"""The four stiles of the two sections."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint

from .constants import SECTIONS, SIDES, STILE, SectionDimensions


class Stiles:
	"""Box sections with softly crowned broad faces, two to a section."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for section in SECTIONS:
			for side, sign in SIDES.items():
				self._stile(f"stile-{section.name}-{side}", section, sign)

	def _stile(self, name: str, section: SectionDimensions, sign: float) -> None:
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				self.frame(section, sign), self.outline(), span=(section.start, section.head), bevel=STILE.end_edge
			),
			section.finish,
		)

	def frame(self, section: SectionDimensions, sign: float) -> Frame:
		"""A frame on the line of a stile: u runs out of the climbing side, v across and w along from X zero."""
		origin = Vector((0.0, sign * section.middle_y, section.level))
		return Frame(origin, Vector((0, 0, 1)), Vector((0, 1, 0)), Vector((1, 0, 0)))

	def outline(self, *, lap: float = 0.0) -> list[PathPoint]:
		"""The section of a stile: a rounded rectangle whose broad faces swell toward their middles.

		lap grows it by that much on every side, with concentric corners.
		"""
		paths = self.geometry.paths
		plain = paths.densified(paths.box((0.0, 0.0), (STILE.depth, STILE.thickness), STILE.corner), STILE.spacing)
		crowned = paths.crowned(plain, half=STILE.depth / 2, face=STILE.thickness / 2, rise=STILE.crown)
		return [PathPoint(x + nx * lap, y + ny * lap, nx, ny) for x, y, nx, ny in crowned]
