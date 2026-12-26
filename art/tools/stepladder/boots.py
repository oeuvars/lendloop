"""The black boots at the foot of the stiles."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Section
from materials.types import Finish

from .constants import BOOT, SIDES
from .leans import Lean, Leans
from .stiles import Stiles


class Boots:
	"""One shoe on each stile: the section of the stile grown, along the lean, down to a level sole.

	A groove all round sets the sole off from the boot above it.
	"""

	def __init__(self, geometry: Geometry, leans: Leans, stiles: Stiles) -> None:
		self.geometry = geometry
		self._leans = leans
		self._stiles = stiles

	def build(self) -> None:
		for lean in self._leans.both:
			for side, sign in SIDES.items():
				self._boot(f"boot-{lean.name}-{side}", lean, sign)

	def _boot(self, name: str, lean: Lean, sign: float) -> None:
		x = sign * lean.leg.middle_x
		outline = self._stiles.outline(lean.leg, lap=BOOT.lap)
		core = self._stiles.outline(lean.leg, lap=BOOT.lap - BOOT.groove_depth)
		half_groove = BOOT.groove_width / 2
		low, high = BOOT.groove_level - half_groove, BOOT.groove_level + half_groove
		self._loft(
			f"{name}-sole",
			[self._level(lean, x, 0.0, outline), self._level(lean, x, low, outline)],
			(BOOT.sole_edge, BOOT.groove_edge),
		)
		self._loft(
			f"{name}-groove",
			[
				self._level(lean, x, low - half_groove, core),
				self._level(lean, x, high + half_groove, core),
			],
			BOOT.floor_edge,
		)
		self._loft(
			name,
			[self._level(lean, x, high, outline), self._square(lean, x, BOOT.length, outline)],
			(BOOT.groove_edge, BOOT.top_edge),
		)

	def _loft(self, name: str, sections: list[Section], bevel: float | tuple[float, float]) -> None:
		self.geometry.add(name, self.geometry.lofts.build(sections, bevel=bevel), Finish.MATTE_BLACK)

	def _level(self, lean: Lean, x: float, height: float, outline: list[PathPoint]) -> Section:
		"""The level cut through the boot at a height."""
		return Section(self._leans.plan(x=x, y=lean.y(height), z=height), lean.level_cut(outline))

	def _square(self, lean: Lean, x: float, distance: float, outline: list[PathPoint]) -> Section:
		"""The cut square to the lean at a distance up it from the floor."""
		origin = Vector((x, lean.y(0.0), 0.0)) + lean.along * distance
		return Section(Frame(origin, lean.square, Vector((1, 0, 0)), lean.along), outline)
