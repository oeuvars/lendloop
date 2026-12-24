"""2D outlines and profiles with exact normals."""

from __future__ import annotations

from math import atan2, ceil, cos, pi, sin, tan

from .constants import TESSELLATION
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
			if abs(turn) < 1e-4:
				points.append(PathPoint(x, y, *first))
				continue
			if radius <= 0:
				points.append(PathPoint(x, y, *first))
				points.append(PathPoint(x, y, *second))
				continue

			reach_in = ((x - previous[0]) ** 2 + (y - previous[1]) ** 2) ** 0.5
			reach_out = ((following[0] - x) ** 2 + (following[1] - y) ** 2) ** 0.5
			reach_in *= 0.499 if is_filleted(index - 1) else 0.999
			reach_out *= 0.499 if is_filleted(index + 1) else 0.999
			half = tan(abs(turn) / 2)
			tangent = min(radius * half, reach_in, reach_out)
			radius = tangent / half

			start = (x - incoming[0] * tangent, y - incoming[1] * tangent)
			side = 1.0 if turn > 0 else -1.0
			center = (start[0] - incoming[1] * radius * side, start[1] + incoming[0] * radius * side)
			arm = (start[0] - center[0], start[1] - center[1])
			steps = max(3, ceil(abs(turn) / (pi / 2) * TESSELLATION.quarter_segments))
			for step in range(steps + 1):
				angle = turn * step / steps
				offset = self._rotated(arm, angle)
				points.append(PathPoint(center[0] + offset[0], center[1] + offset[1], *self._rotated(first, angle)))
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

	def circle(self, center: tuple[float, float], radius: float, *, segments: int = 72) -> list[PathPoint]:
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
