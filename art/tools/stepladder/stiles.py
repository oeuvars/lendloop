"""The four aluminium stiles."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint

from .constants import SIDES, STILE, LegDimensions
from .leans import Lean, Leans


class Stiles:
	"""Box sections with softly crowned broad faces, two on each leaning line."""

	def __init__(self, geometry: Geometry, leans: Leans) -> None:
		self.geometry = geometry
		self._leans = leans

	def build(self) -> None:
		for lean in self._leans.both:
			for side, sign in SIDES.items():
				self._stile(f"stile-{lean.name}-{side}", lean, sign)

	def _stile(self, name: str, lean: Lean, sign: float) -> None:
		foot = Vector((sign * lean.leg.middle_x, lean.y(0.0), 0.0))
		frame = Frame(foot, lean.square, Vector((sign, 0.0, 0.0)), lean.along)
		span = (lean.distance(STILE.foot), lean.distance(STILE.head))
		self.geometry.add(
			name,
			self.geometry.slabs.build(frame, self.outline(lean.leg), span=span, bevel=STILE.end_edge),
			lean.leg.finish,
		)

	def outline(self, leg: LegDimensions, *, lap: float = 0.0) -> list[PathPoint]:
		"""The section of a stile: a rounded rectangle whose broad faces swell toward their middles.

		lap grows it by that much on every side, with concentric corners.
		"""
		paths = self.geometry.paths
		plain = paths.densified(paths.box((0.0, 0.0), (leg.depth, leg.thickness), STILE.corner), STILE.spacing)
		crowned = paths.crowned(plain, half=leg.depth / 2, face=leg.thickness / 2, rise=STILE.crown)
		return [PathPoint(x + nx * lap, y + ny * lap, nx, ny) for x, y, nx, ny in crowned]
