"""Belt clip on the back plate."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import CLIP


class Clip:
	"""A steel strip with rounded bends, extruded across the case."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# Extrudes a (y, z) profile along X.
		self._end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))

	def build(self) -> None:
		self.geometry.add(
			"belt-clip",
			self.geometry.slabs.build(
				self._end, self.geometry.paths.rounded(self._strip()), span=CLIP.span, bevel=0.025
			),
			Finish.SATIN_METAL,
		)

	def _strip(self) -> list[Corner]:
		"""Offsets the bent centre line by half the thickness on both sides."""
		line = []
		for point in self.geometry.paths.rounded(list(CLIP.line), closed=False):
			if not line or abs(point.x - line[-1].x) > 1e-5 or abs(point.y - line[-1].y) > 1e-5:
				line.append(point)
		half = CLIP.thickness / 2
		last = len(line) - 1
		sides = []
		for sign, ordered in ((1.0, line), (-1.0, line[::-1])):
			sides.extend(
				(
					point.x + sign * point.nx * half,
					point.y + sign * point.ny * half,
					0.035 if index in (0, last) else None,
				)
				for index, point in enumerate(ordered)
			)
		return sides
