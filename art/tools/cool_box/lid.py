"""The lid as one skin, so that its dome, its recess and its rounded edge run into each other."""

from __future__ import annotations

from math import cos, hypot, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import PathPoint
from materials.types import Finish

from .constants import LID


class Lid:
	"""Rings from the underside up the edge and then in across the top to a line down its middle."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		outline = self.geometry.paths.densified(
			self.geometry.paths.box((0.0, 0.0), LID.size, LID.corner), LID.spacing
		)
		surface = Surface()
		rings = [*self._lower_edge(surface, outline), *self._upper_edge(surface, outline)]
		rings.extend(self._top(surface, outline))
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		surface.face(rings[0])
		self.geometry.add("lid", surface, Finish.OFF_WHITE_PLASTIC)

	def _lower_edge(self, surface: Surface, outline: list[PathPoint]) -> list[list[int]]:
		rings = []
		for step in range(LID.edge_segments + 1):
			angle = pi / 2 * (step / LID.edge_segments - 1)
			level = LID.foot + LID.lower_edge * (1 + sin(angle))
			rings.append(
				[
					surface.vertex(
						Vector((*self._inset(point, LID.lower_edge * (1 - cos(angle))), level)),
						Vector((point.nx * cos(angle), point.ny * cos(angle), sin(angle))),
					)
					for point in outline
				]
			)
		return rings

	def _upper_edge(self, surface: Surface, outline: list[PathPoint]) -> list[list[int]]:
		rings = []
		radius = LID.upper_edge
		for step in range(LID.edge_segments + 1):
			angle = pi / 2 * step / LID.edge_segments
			ring = []
			for point in outline:
				inner = self._inset(point, radius)
				level = self._height(*inner) - radius * (1 - sin(angle))
				# The round tips over into the slope of the dome, so that no crease shows where the two meet.
				side = Vector((point.nx * cos(angle), point.ny * cos(angle), 0.0))
				ring.append(
					surface.vertex(
						Vector((*self._inset(point, radius * (1 - cos(angle))), level)),
						(side + self._normal(*inner) * sin(angle)).normalized(),
					)
				)
			rings.append(ring)
		return rings

	def _top(self, surface: Surface, outline: list[PathPoint]) -> list[list[int]]:
		# Every point of the edge walks to the nearest point of the line down the middle.
		spine = (LID.size[0] - LID.size[1]) / 2
		starts = [self._inset(point, LID.upper_edge) for point in outline]
		rings = []
		for ring in range(1, LID.rings + 1):
			share = ring / LID.rings
			points = [
				(x + (max(-spine, min(x, spine)) - x) * share, y * (1 - share)) for x, y in starts
			]
			rings.append(
				[surface.vertex(Vector((x, y, self._height(x, y))), self._normal(x, y)) for x, y in points]
			)
		return rings

	def _inset(self, point: PathPoint, depth: float) -> tuple[float, float]:
		return point.x - point.nx * depth, point.y - point.ny * depth

	def _height(self, x: float, y: float) -> float:
		"""Height of the top: a dome that dies out at the edge, less the recess of the handle."""
		half_width, half_depth = (size / 2 - LID.upper_edge for size in LID.size)
		across = max(1.0 - (x / half_width) ** 2, 0.0)
		along = max(1.0 - (y / half_depth) ** 2, 0.0)
		dome = LID.crown * across * along
		return LID.top - LID.crown + dome - LID.recess_depth * self._recess(x, y)

	def _recess(self, x: float, y: float) -> float:
		"""1 on the floor of the recess, 0 outside it and eased between."""
		radius = LID.recess_corner
		beyond_x = abs(x) - LID.recess[0] / 2 + radius
		beyond_y = abs(y) - LID.recess[1] / 2 + radius
		distance = hypot(max(beyond_x, 0.0), max(beyond_y, 0.0)) + min(max(beyond_x, beyond_y), 0.0) - radius
		share = min(max(0.5 - distance / LID.recess_ease, 0.0), 1.0)
		return share * share * (3.0 - 2.0 * share)

	def _normal(self, x: float, y: float) -> Vector:
		step = LID.spacing / 4
		rise_x = (self._height(x + step, y) - self._height(x - step, y)) / (2 * step)
		rise_y = (self._height(x, y + step) - self._height(x, y - step)) / (2 * step)
		return Vector((-rise_x, -rise_y, 1.0)).normalized()
