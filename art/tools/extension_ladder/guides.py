"""The brackets that hold the two sections together."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BASE, FLY, GUIDE, SIDES, STILE


class Guides:
	"""A clamp at the head of the base and one at the foot of the fly, on each side.

	Seen along the ladder each is one rounded shape that wraps the stile of the base and the stile of the fly.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._clamp(f"guide-head-{side}", GUIDE.head_span, sign)
			self._clamp(f"guide-foot-{side}", GUIDE.foot_span, sign)

	def _clamp(self, name: str, span: tuple[float, float], sign: float) -> None:
		along = Frame(Vector((0.0, 0.0, 0.0)), Vector((0.0, sign, 0.0)), Vector((0, 0, 1)), Vector((1, 0, 0)))
		outline = self.geometry.paths.rounded([(out, height, GUIDE.corner) for out, height in self._profile()])
		self.geometry.add(
			name,
			self.geometry.slabs.build(along, outline, span=span, bevel=GUIDE.edge),
			Finish.MATTE_BLACK,
		)

	def _profile(self) -> list[tuple[float, float]]:
		"""The tightest shape round both stiles, in (distance from the middle, height)."""
		half = STILE.depth / 2 + GUIDE.wall
		base_in, base_out = BASE.inner_face - GUIDE.wall, BASE.outer_face + GUIDE.wall
		fly_in, fly_out = FLY.inner_face - GUIDE.wall, FLY.outer_face + GUIDE.wall
		return [
			(base_in, BASE.level - half),
			(base_out, BASE.level - half),
			(base_out, BASE.level + half),
			(fly_out, FLY.level + half),
			(fly_in, FLY.level + half),
			(fly_in, FLY.level - half),
		]
