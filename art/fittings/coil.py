"""The line of a lead or a hose that lies in a neat bundle.

The turns lie packed like real ones: the lowest layer side by side, each further layer in the
hollows of the one below, filled from one side and then back from the other. The line holds its
place for most of a turn and then steps to the next one, over a sixth of a turn and at an angle
that changes from turn to turn. A step within a layer rolls over the cable below it and a step up
rolls over the cable beside it, so that nothing cuts into anything. What the unevenness of the
turns still brings together is pushed apart.
"""

from __future__ import annotations

from math import atan2, cos, hypot, pi, radians, sin, sqrt, tau

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from .constants import COIL
from .types import CoilSpec

#: A place in the cross section of a bundle: offset from the mean radius, height and layer.
Place = tuple[float, float, int]


class Coil:
	"""Lays the turns of a bundle and gives the line through them. It builds nothing."""

	def line(self, spec: CoilSpec) -> list[tuple[float, float, float]]:
		"""The points of the line in order, from where it comes in to where it goes out, as knots of a spline."""
		pitch = 2 * spec.cable_radius * COIL.pitch
		places = self._places(spec, pitch)
		starts = self._steps(places)
		sign = -1.0 if spec.clockwise else 1.0
		sweep = self._sweep(spec, starts, sign)

		count = round(sweep / COIL.sample_deg) + 1
		angles = np.linspace(0.0, sweep, count)
		flat = [self._at(spec, places, starts, pitch, sweep, angle) for angle in angles]
		theta = np.radians(spec.enter_deg + sign * angles)
		reach = np.array([radius for radius, _ in flat])
		points = np.stack([reach * np.cos(theta), reach * np.sin(theta), np.array([z for _, z in flat])], axis=1)
		points = self._apart(spec, points)

		knots = [*range(0, count - 1, COIL.knot_every), count - 1]
		if knots[-1] - knots[-2] < COIL.knot_every / 2:
			del knots[-2]
		up = Vector(spec.heading).normalized()
		first = Vector((1.0, 0.0, 0.0)) if abs(up.x) < COIL.steepest else Vector((0.0, 1.0, 0.0))
		u = (first - up * first.dot(up)).normalized()
		v = up.cross(u)
		middle = Vector(spec.middle)
		return [tuple(middle + u * points[k][0] + v * points[k][1] + up * points[k][2]) for k in knots]

	def _places(self, spec: CoilSpec, pitch: float) -> list[Place]:
		"""The place of every turn in the cross section, in the order in which the line fills them."""
		if spec.axial:
			return [(0.0, spec.cable_radius + index * pitch, 0) for index in range(spec.turns)]
		places: list[Place] = []
		layer = 0
		while len(places) < spec.turns:
			count = spec.across - layer % 2
			order = range(count - 1, -1, -1) if layer % 2 == 0 else range(count)
			height = spec.cable_radius + layer * pitch * sqrt(3) / 2
			places += [((index - (count - 1) / 2) * pitch, height, layer) for index in order]
			layer += 1
		return places[: spec.turns]

	def _series(self, index: int, salt: int) -> float:
		"""A number from 0 to 1 that is the same at every render and spreads evenly over the turns."""
		return ((index + 1) * COIL.series + salt * COIL.series**2) % 1.0

	def _steps(self, places: list[Place]) -> list[float]:
		"""The angle of the line, counted from where it comes in, at which each step begins."""
		starts, lag = [], 0.0
		for index in range(len(places) - 1):
			climbs = places[index][2] != places[index + 1][2]
			low, high = COIL.climb_shift_deg if climbs else COIL.shift_deg
			lag += low + (high - low) * self._series(index, 0)
			starts.append(360.0 * (index + 1) - lag)
		return starts

	def _sweep(self, spec: CoilSpec, starts: list[float], sign: float) -> float:
		"""The angle that the whole line runs through, so that it goes out where it is asked to."""
		turn = (sign * (spec.leave_deg - spec.enter_deg)) % 360.0
		least = (starts[-1] + COIL.step_deg if starts else 0.0) + COIL.tail_deg + COIL.leave_run_deg
		return turn + 360.0 * np.ceil((least - turn) / 360.0)

	def _at(
		self,
		spec: CoilSpec,
		places: list[Place],
		starts: list[float],
		pitch: float,
		sweep: float,
		angle: float,
	) -> tuple[float, float]:
		"""Radius and height of the line at an angle from where it comes in."""
		done = sum(1 for start in starts if angle >= start + COIL.step_deg)
		if done < len(starts) and angle > starts[done]:
			share = self._eased((angle - starts[done]) / COIL.step_deg)
			offset, height = self._stepped(places, done, pitch, share)
			first, second = self._unevenness(spec, done, angle), self._unevenness(spec, done + 1, angle)
			radius_off, height_off = (a + (b - a) * share for a, b in zip(first, second))
		else:
			offset, height, _ = places[done]
			radius_off, height_off = self._unevenness(spec, done, angle)
		leaving = (angle - (sweep - COIL.leave_run_deg)) / COIL.leave_run_deg
		if leaving > 0:
			offset, height = self._leaving(spec, places, pitch, (offset, height), min(leaving, 1.0))
		return spec.radius + offset + radius_off, height + height_off

	def _unevenness(self, spec: CoilSpec, index: int, angle: float) -> tuple[float, float]:
		"""How far one turn is off in radius and height. Half of the radius swings once round the turn."""
		most = COIL.radius_off * spec.radius / 2
		swing = cos(radians(angle) + tau * self._series(index, 2))
		radius_off = most * (2 * self._series(index, 1) - 1) + most * swing
		height_off = COIL.height_off * 2 * spec.cable_radius * self._series(index, 3)
		return radius_off, height_off

	def _stepped(self, places: list[Place], index: int, pitch: float, share: float) -> tuple[float, float]:
		"""Offset and height on the way from one place to the next."""
		offset, height, layer = places[index]
		next_offset, next_height, next_layer = places[index + 1]
		across = offset + (next_offset - offset) * share
		if layer == next_layer:
			if layer == 0:
				# The same height in a flat layer, the next one along where the turns stand side by side.
				return across, height + (next_height - height) * share
			# Over the crest of the cable that lies between the two hollows.
			middle = (offset + next_offset) / 2
			below = height - pitch * sqrt(3) / 2
			return across, below + sqrt(max(pitch**2 - (across - middle) ** 2, 0.0))
		if index > 0 and places[index - 1][2] == layer:
			beside_offset, beside_height, _ = places[index - 1]
			start = (offset - beside_offset, height - beside_height)
			end = (next_offset - beside_offset, next_height - beside_height)
			if abs(hypot(*end) - hypot(*start)) < pitch * COIL.alike:
				# Round the cable beside it, which carries the line up into the hollow.
				first = atan2(start[1], start[0])
				turn = (atan2(end[1], end[0]) - first + pi) % tau - pi
				angle = first + turn * share
				reach = hypot(*start)
				return beside_offset + reach * cos(angle), beside_height + reach * sin(angle)
		return across, height + (next_height - height) * share

	def _leaving(
		self, spec: CoilSpec, places: list[Place], pitch: float, held: tuple[float, float], share: float
	) -> tuple[float, float]:
		"""Out of the last place, over the turns of the top layer and clear of the outside of the ring."""
		offset, height = held
		outer = max(place[0] for place in places) + pitch
		across = offset + (outer - offset) * self._eased(share)
		top = max(place[1] for place in places)
		lift = max(top - height, 0.0) + pitch * (1.0 if offset + pitch / 2 < outer - pitch else 0.0)
		climbed, falls = COIL.leave_climb
		rise = self._eased(share / climbed) * (1.0 - self._eased((share - falls) / (1.0 - falls)) * COIL.leave_dip)
		return across, height + lift * rise

	def _eased(self, share: float) -> float:
		share = min(max(share, 0.0), 1.0)
		return share * share * (3.0 - 2.0 * share)

	def _apart(self, spec: CoilSpec, points: np.ndarray) -> np.ndarray:
		"""The points with every pair of stretches that sink into each other pushed apart."""
		diameter = 2 * spec.cable_radius
		lengths = np.concatenate([[0.0], np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))])
		far = np.abs(lengths[:, None] - lengths[None, :]) > COIL.neighbourhood * diameter
		least = diameter * (1 - COIL.sink)
		reach = int(COIL.spread_reach * COIL.spread) + 1
		kernel = np.exp(-0.5 * (np.arange(-reach, reach + 1) / COIL.spread) ** 2)
		for _round in range(COIL.rounds):
			between = points[:, None, :] - points[None, :, :]
			distance = np.sqrt((between**2).sum(axis=2))
			depth = np.where(far, np.maximum(least - distance, 0.0), 0.0)
			if depth.max() < diameter * COIL.settled:
				break
			# Each point is pushed by the deepest of its contacts, so that a long contact does not add up.
			deepest = depth.argmax(axis=1)
			rows = np.arange(len(points))
			amount = depth[rows, deepest]
			away = between[rows, deepest] / np.maximum(distance[rows, deepest], 1e-9)[:, None]
			push = away * (amount / 2)[:, None]
			spread = np.zeros_like(push)
			weight = np.zeros(len(points))
			for shift, factor in zip(range(-reach, reach + 1), kernel):
				moved = np.roll(push, shift, axis=0) * factor
				counted = np.roll((amount > 0) * factor, shift)
				if shift > 0:
					moved[:shift], counted[:shift] = 0.0, 0.0
				elif shift < 0:
					moved[shift:], counted[shift:] = 0.0, 0.0
				spread += moved
				weight += counted
			points = points + spread / np.maximum(weight, 1.0)[:, None]
			points[:, 2] = np.maximum(points[:, 2], spec.cable_radius)
		return points
