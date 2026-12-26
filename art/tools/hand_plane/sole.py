"""The ground steel sole with its two chamfers and its bellied flank."""

from __future__ import annotations

from math import sqrt

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import PathPoint
from materials.types import Finish

from .constants import SOLE


class Sole:
	"""Rings of the plan outline, one for every point of the profile of the flank."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		outline = self.geometry.paths.box((0.0, 0.0), SOLE.size, SOLE.corner)
		surface = Surface()
		slant = sqrt(0.5)
		low, high = SOLE.chamfer, SOLE.height - SOLE.chamfer
		middle, half = (low + high) / 2, (high - low) / 2
		flank = []
		for step in range(SOLE.belly_steps + 1):
			z = low + (high - low) * step / SOLE.belly_steps
			share = (z - middle) / half
			# The flank leans as the parabola of its belly does.
			lean = 2 * SOLE.belly * share / half
			size = sqrt(1 + lean * lean)
			flank.append((SOLE.belly * (1 - share * share), z, 1 / size, lean / size))
		# Each strip has its own rings, so that the chamfers stay crisp lines.
		strips = (
			[(-SOLE.chamfer, 0.0, slant, -slant), (0.0, low, slant, -slant)],
			flank,
			[(0.0, high, slant, slant), (-SOLE.chamfer, SOLE.height, slant, slant)],
		)
		for strip in strips:
			rings = [self._ring(surface, outline, out, z, radial, up) for out, z, radial, up in strip]
			for first, second in zip(rings, rings[1:]):
				surface.bridge(first, second)
		surface.face(self._ring(surface, outline, -SOLE.chamfer, 0.0, 0.0, -1.0))
		surface.face(self._ring(surface, outline, -SOLE.chamfer, SOLE.height, 0.0, 1.0))
		self.geometry.add("sole", surface, Finish.SATIN_STEEL)

	def _ring(
		self, surface: Surface, outline: list[PathPoint], out: float, z: float, radial: float, up: float
	) -> list[int]:
		return [
			surface.vertex(
				Vector((point.x + point.nx * out, point.y + point.ny * out, z)),
				Vector((point.nx * radial, point.ny * radial, up)),
			)
			for point in outline
		]
