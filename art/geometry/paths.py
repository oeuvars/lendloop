"""2D outlines and profiles with exact normals."""

from __future__ import annotations

from math import atan2, ceil, cos, pi, sin, tan

from .constants import OUTLINE, TESSELLATION
from .types import Corner, PathPoint


class Paths:
	"""Builds filleted polygons, boxes and circles.

	A closed path points its normals away from the area it encloses. An open
	path points them to the left of the direction of travel, which is outward
	for a lathe profile drawn from the low end of the axis to the high end.
	"""

	def rounded(self, corners: list[Corner], *, closed: bool = True) -> list[PathPoint]:
		count = len(corners)
		counterclockwise = closed and self._area(corners) > 0

		def normal(direction: tuple[float, float]) -> tuple[float, float]:
			if counterclockwise:
				return (direction[1], -direction[0])
			return (-direction[1], direction[0])

		def is_filleted(index: int) -> bool:
			if not closed and index % count in (0, count - 1):
				return False
			radius = corners[index % count][2]
			return radius is not None and radius > 0

		points: list[PathPoint] = []
		for index, (x, y, radius) in enumerate(corners):
			previous = corners[(index - 1) % count]
			following = corners[(index + 1) % count]
			if not closed and index == 0:
				points.append(PathPoint(x, y, *normal(self._unit(following[0] - x, following[1] - y))))
				continue
			if not closed and index == count - 1:
				points.append(PathPoint(x, y, *normal(self._unit(x - previous[0], y - previous[1]))))
				continue

			incoming = self._unit(x - previous[0], y - previous[1])
			outgoing = self._unit(following[0] - x, following[1] - y)
			turn = atan2(
				incoming[0] * outgoing[1] - incoming[1] * outgoing[0],
				incoming[0] * outgoing[0] + incoming[1] * outgoing[1],
			)
			first = normal(incoming)
			second = normal(outgoing)

			if radius is None:
				points.append(PathPoint(x, y, *self._unit(first[0] + second[0], first[1] + second[1])))
				continue
			if abs(turn) < OUTLINE.straight_turn:
				points.append(PathPoint(x, y, *first))
				continue
			if radius <= 0:
				points.append(PathPoint(x, y, *first))
				points.append(PathPoint(x, y, *second))
				continue

			reach_in = ((x - previous[0]) ** 2 + (y - previous[1]) ** 2) ** 0.5
			reach_out = ((following[0] - x) ** 2 + (following[1] - y) ** 2) ** 0.5
			reach_in *= OUTLINE.shared_reach if is_filleted(index - 1) else OUTLINE.free_reach
			reach_out *= OUTLINE.shared_reach if is_filleted(index + 1) else OUTLINE.free_reach
			half = tan(abs(turn) / 2)
			tangent = min(radius * half, reach_in, reach_out)
			radius = tangent / half

			start = (x - incoming[0] * tangent, y - incoming[1] * tangent)
			side = 1.0 if turn > 0 else -1.0
			center = (start[0] - incoming[1] * radius * side, start[1] + incoming[0] * radius * side)
			arm = (start[0] - center[0], start[1] - center[1])
			steps = max(OUTLINE.fewest_steps, ceil(abs(turn) / (pi / 2) * TESSELLATION.quarter_segments))
			for step in range(steps + 1):
				angle = turn * step / steps
				offset = self._rotated(arm, angle)
				points.append(PathPoint(center[0] + offset[0], center[1] + offset[1], *self._rotated(first, angle)))
		return points

	def domed(self, *, end: float, radius: float, edge: float, dome: float) -> list[PathPoint]:
		"""Lathe profile that closes a cylinder with a rounded edge and a shallow spherical face.

		It starts where the edge leaves the cylinder of the given radius and ends at
		the apex, at end along the axis. dome is the radius of the sphere.
		"""
		reach = radius - edge
		sphere = end - dome
		center = sphere + ((dome - edge) ** 2 - reach**2) ** 0.5
		tangent = atan2(reach, center - sphere)
		steps = TESSELLATION.dome_steps
		points = []
		for step in range(steps + 1):
			angle = pi / 2 + (tangent - pi / 2) * step / steps
			points.append(
				PathPoint(center + edge * cos(angle), reach + edge * sin(angle), cos(angle), sin(angle))
			)
		for step in range(1, steps + 1):
			angle = tangent * (1 - step / steps)
			points.append(PathPoint(sphere + dome * cos(angle), dome * sin(angle), cos(angle), sin(angle)))
		return points

	def densified(self, points: list[PathPoint], spacing: float) -> list[PathPoint]:
		"""A closed path with points added so that no edge is longer than spacing."""
		result: list[PathPoint] = []
		for index, start in enumerate(points):
			end = points[(index + 1) % len(points)]
			pieces = max(1, ceil(((end.x - start.x) ** 2 + (end.y - start.y) ** 2) ** 0.5 / spacing))
			for piece in range(pieces):
				blend = piece / pieces
				result.append(
					PathPoint(
						start.x + (end.x - start.x) * blend,
						start.y + (end.y - start.y) * blend,
						*self._unit(
							start.nx + (end.nx - start.nx) * blend,
							start.ny + (end.ny - start.ny) * blend,
						),
					)
				)
		return result

	def crowned(self, outline: list[PathPoint], *, half: float, face: float, rise: float) -> list[PathPoint]:
		"""A closed path swelled in y, so that a flat face catches light as a line beside a band.

		The face at y = face stands out by rise at x = 0 and by nothing at x = plus and minus half, and every
		other y grows in the same ratio, so y = 0 stays where it is. The normals are exact. The outline needs
		points along its faces to carry the curve, which densified gives it.
		"""
		points = []
		for point in outline:
			stretch = 1 + rise * (1 - (point.x / half) ** 2) / face
			slope = -2 * rise * point.x * point.y / (half**2 * face)
			normal = self._unit(point.nx - slope / stretch * point.ny, point.ny / stretch)
			points.append(PathPoint(point.x, point.y * stretch, *normal))
		return points

	def box(
		self,
		center: tuple[float, float],
		size: tuple[float, float],
		radius: float | tuple[float, float, float, float],
	) -> list[PathPoint]:
		"""Rounded rectangle. A tuple of radii runs bottom left, bottom right, top right, top left."""
		radii = radius if isinstance(radius, tuple) else (radius,) * 4
		left, right = center[0] - size[0] / 2, center[0] + size[0] / 2
		bottom, top = center[1] - size[1] / 2, center[1] + size[1] / 2
		return self.rounded(
			[
				(left, bottom, radii[0]),
				(right, bottom, radii[1]),
				(right, top, radii[2]),
				(left, top, radii[3]),
			]
		)

	def circle(self, center: tuple[float, float], radius: float, *, segments: int) -> list[PathPoint]:
		points = []
		for index in range(segments):
			angle = 2 * pi * index / segments
			points.append(
				PathPoint(center[0] + radius * cos(angle), center[1] + radius * sin(angle), cos(angle), sin(angle))
			)
		return points

	def _area(self, corners: list[Corner]) -> float:
		total = 0.0
		for index, (x, y, _) in enumerate(corners):
			following = corners[(index + 1) % len(corners)]
			total += x * following[1] - following[0] * y
		return total / 2

	def _unit(self, x: float, y: float) -> tuple[float, float]:
		length = (x * x + y * y) ** 0.5
		if length == 0:
			return (0.0, 0.0)
		return (x / length, y / length)

	def _rotated(self, vector: tuple[float, float], angle: float) -> tuple[float, float]:
		return (
			vector[0] * cos(angle) - vector[1] * sin(angle),
			vector[0] * sin(angle) + vector[1] * cos(angle),
		)
