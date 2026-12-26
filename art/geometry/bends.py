"""Lines as a tube bender makes them: straight runs with a round bend at every corner."""

from __future__ import annotations

from math import ceil, cos, pi, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import OUTLINE, TESSELLATION, TOLERANCE
from .types import Station


class Bends:
	"""Lays the stations of a bent line, for Sweeps.round to sweep.

	Unlike the spline of Sweeps.line, the runs are exactly straight and the bends are
	exact arcs that leave and meet the runs tangentially.
	"""

	def line(
		self, corners: list[tuple[Vector, float]], *, spacing: float, closed: bool = False
	) -> list[Station]:
		"""The line past the corners, each given as (point, bend radius), with stations at most spacing apart.

		An open line starts on its first corner and ends on its last, and the radius
		of those two is 0. A closed line bends at every corner. It starts and ends in
		the middle of the run from the last corner to the first, so the two end faces
		of a sweep along it meet inside the tube and the tube reads as one ring.

		Raises ValueError where a bend does not fit between its neighbours.
		"""
		points = [point for point, _ in corners]
		count = len(points)
		if count < (3 if closed else 2):
			raise ValueError(f"A {'closed' if closed else 'open'} line needs more than {count} corners")
		if not closed and (corners[0][1] or corners[-1][1]):
			raise ValueError("The ends of an open line have no bend, so their radius is 0")
		runs = range(count if closed else count - 1)
		lengths = [(points[(index + 1) % count] - points[index]).length for index in runs]
		if min(lengths) <= TOLERANCE.point:
			raise ValueError("Two corners that follow each other lie on the same point")
		headings = [(points[(index + 1) % count] - points[index]).normalized() for index in runs]
		bent = range(count) if closed else range(1, count - 1)
		tangents = [0.0] * count
		for index in bent:
			tangents[index] = self._tangent(headings[index - 1], headings[index], corners[index])
		for index in runs:
			following = (index + 1) % count
			if tangents[index] + tangents[following] > lengths[index] + TOLERANCE.point:
				raise ValueError(
					f"The bends at {tuple(points[index])} and {tuple(points[following])} need "
					f"{tangents[index] + tangents[following]:.3f} of a run that is {lengths[index]:.3f} long"
				)

		start, finish = points[0], points[-1]
		if closed:
			spare = lengths[-1] - tangents[-1] - tangents[0]
			start = finish = points[-1] + headings[-1] * (tangents[-1] + spare / 2)
		stations = [Station(start.copy(), headings[-1 if closed else 0], 0.0)]
		for index in bent:
			point, radius = corners[index]
			incoming = headings[index - 1]
			self._straight(stations, point - incoming * tangents[index], incoming, spacing)
			self._bend(stations, incoming, headings[index], radius, spacing)
		self._straight(stations, finish, headings[-1], spacing)
		return stations

	def through(self, points: list[Vector], *, closed: bool = False) -> list[Station]:
		"""Each point with the direction through its neighbours. A closed run ends on its first point again."""
		run = [*points, points[0]] if closed else points
		last = len(run) - 1
		stations, reach = [], 0.0
		for index, point in enumerate(run):
			before = run[index - 1] if index else run[last - 1 if closed else 0]
			after = run[index + 1] if index < last else run[1 if closed else last]
			if index:
				reach += (point - run[index - 1]).length
			stations.append(Station(point, (after - before).normalized(), reach))
		return stations

	def _tangent(self, incoming: Vector, outgoing: Vector, corner: tuple[Vector, float]) -> float:
		"""How much of the run on each side of a corner its bend takes."""
		point, radius = corner
		turn = incoming.angle(outgoing)
		if turn < OUTLINE.straight_turn:
			return 0.0
		if radius <= 0:
			raise ValueError(f"The line turns at {tuple(point)}, which needs a bend radius above 0")
		return radius * tan(turn / 2)

	def _straight(self, stations: list[Station], end: Vector, heading: Vector, spacing: float) -> None:
		"""Adds a run from the last station to end. Nothing is added where two bends meet."""
		start = stations[-1]
		length = (end - start.point).length
		if length <= TOLERANCE.point:
			return
		pieces = ceil(length / spacing)
		for piece in range(1, pieces + 1):
			share = piece / pieces
			stations.append(Station(start.point.lerp(end, share), heading, start.reach + length * share))

	def _bend(
		self, stations: list[Station], incoming: Vector, outgoing: Vector, radius: float, spacing: float
	) -> None:
		"""Adds the arc that turns the line from incoming to outgoing, from the last station on."""
		turn = incoming.angle(outgoing)
		if turn < OUTLINE.straight_turn:
			return
		start = stations[-1]
		# Unit vector from the start of the arc toward its middle.
		across = (outgoing - incoming * cos(turn)).normalized()
		middle = start.point + across * radius
		length = radius * turn
		steps = max(ceil(length / spacing), ceil(turn / (pi / 2) * TESSELLATION.quarter_segments))
		for step in range(1, steps + 1):
			angle = turn * step / steps
			point = middle - across * (radius * cos(angle)) + incoming * (radius * sin(angle))
			heading = incoming * cos(angle) + across * sin(angle)
			stations.append(Station(point, heading.normalized(), start.reach + length * step / steps))
