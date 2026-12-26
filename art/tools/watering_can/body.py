"""The body with its base ring, lid, opening and inside."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import BODY, SHELL
from .grid import skin
from .shell import Shell


class Body:
	"""A base ring under a dark seam, a swelling wall, and a lid that leaves the front third open."""

	def __init__(self, geometry: Geometry, shell: Shell) -> None:
		self.geometry = geometry
		self._shell = shell
		self._angles = [2 * pi * step / BODY.around for step in range(BODY.around)]

	def build(self) -> None:
		self._base()
		self._seam()
		self._wall()
		self._lid()
		self._lip()
		self._inside()

	def _ring(self, z: float, inset: float) -> list[Vector]:
		return [self._shell.outline(z, inset, angle) for angle in self._angles]

	def _away(self, point: Vector) -> Vector:
		return Vector((point.x, point.y, 0.0))

	def _cap(self, ring: list[Vector], facing: float) -> Surface:
		surface = Surface()
		normal = Vector((0.0, 0.0, facing))
		surface.face([surface.vertex(point, normal) for point in ring])
		return surface

	def _base(self) -> None:
		edge = BODY.foot_edge
		rings = []
		for step in range(BODY.edge_rows + 1):
			angle = pi / 2 * step / BODY.edge_rows
			rings.append(self._ring(edge * (1.0 - cos(angle)), edge * (1.0 - sin(angle))))
		rings.append(self._ring(BODY.seam_low, 0.0))
		surface = skin(rings, lambda point: self._away(point) - Vector((0.0, 0.0, 1.0)) * (point.z < edge / 2))
		surface.merge(self._cap(rings[0], -1.0))
		surface.merge(self._cap(rings[-1], 1.0))
		self.geometry.add("body-base", surface, Finish.OFF_WHITE_PLASTIC)

	def _seam(self) -> None:
		rings = [self._ring(z, BODY.seam_setback) for z in (BODY.seam_low - BODY.wall, BODY.seam_high + BODY.wall)]
		self.geometry.add("body-seam", skin(rings, self._away), Finish.MATTE_BLACK)

	def _wall(self) -> None:
		low, high = BODY.seam_high, SHELL.height - BODY.shoulder
		rings = [self._ring(low + (high - low) * row / BODY.rows, 0.0) for row in range(BODY.rows + 1)]
		for step in range(1, BODY.edge_rows + 1):
			angle = pi / 2 * step / BODY.edge_rows
			rings.append(self._ring(high + BODY.shoulder * sin(angle), BODY.shoulder * (1.0 - cos(angle))))
		surface = skin(rings, lambda point: self._away(point) + Vector((0.0, 0.0, 1.0)) * (point.z > high))
		surface.merge(self._cap(rings[0], -1.0))
		self.geometry.add("body-wall", surface, Finish.OFF_WHITE_PLASTIC)

	def _lid_rings(self, drop: float) -> list[list[Vector]]:
		"""Rings from the shoulder in to the edge of the opening, domed where the lid is wide."""
		return [
			[self._shell.lid(angle, row / BODY.lid_rows, drop=drop) for angle in self._angles]
			for row in range(BODY.lid_rows + 1)
		]

	def _lid(self) -> None:
		rings = self._lid_rings(0.0)
		self.geometry.add("body-lid", skin(rings, lambda _point: Vector((0.0, 0.0, 1.0))), Finish.OFF_WHITE_PLASTIC)

	def _lip(self) -> None:
		edge = [
			self._shell.opening(SHELL.height - BODY.lip / 2, angle) for angle in self._angles
		]
		lip = self.geometry.sweeps.round(self.geometry.bends.through(edge, closed=True), BODY.lip)
		self.geometry.add("body-lip", lip, Finish.OFF_WHITE_PLASTIC)

	def _inside(self) -> None:
		"""The inner skin, black so that the opening reads as one calm dark shape."""
		top = SHELL.height - BODY.wall
		throat = [
			[self._shell.opening(z, angle) for angle in self._angles] for z in (top, SHELL.height - BODY.lip / 2)
		]

		def inward(point: Vector) -> Vector:
			return Vector((BODY.opening[0] - point.x, BODY.opening[1] - point.y, 0.0))

		self.geometry.add("inside-throat", skin(throat, inward), Finish.MATTE_BLACK)
		ceiling = skin(self._lid_rings(BODY.wall), lambda _point: Vector((0.0, 0.0, -1.0)))
		self.geometry.add("inside-ceiling", ceiling, Finish.MATTE_BLACK)
		rings = [self._ring(BODY.floor + (top - BODY.floor) * row / BODY.rows, BODY.wall) for row in range(BODY.rows)]
		rings.append(self._ring(top, BODY.shoulder))
		wall = skin(rings, lambda point: -self._away(point))
		wall.merge(self._cap(rings[0], 1.0))
		self.geometry.add("inside-wall", wall, Finish.MATTE_BLACK)
