"""The jigsaw's shoe: the shared pressed sheet with a slot open at the front, and the scale of the cut line."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame
from materials.types import Finish

from .constants import SHOE, SHOE_SHEET


class Shoe:
	"""The sheet from the shared fitting and the ticks on it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self) -> None:
		self._fittings.shoe(SHOE_SHEET)
		self._scale()

	def _scale(self) -> None:
		"""Ticks on both sides of the slot right behind the curl, longer at every half and whole centimetre."""
		first, last = SHOE.scale_span
		plain, half, whole = SHOE.tick_lengths
		start = SHOE.front + SHOE.curl + SHOE.tick_setback
		ticks = Surface()
		for index in range(round((last - first) / SHOE.scale_step) + 1):
			distance = first + index * SHOE.scale_step
			length = whole if distance % 1.0 == 0.0 else half if distance % 0.5 == 0.0 else plain
			for side in (-1.0, 1.0):
				frame = Frame(
					Vector((start + length / 2, side * distance, SHOE.thickness)),
					Vector((1, 0, 0)),
					Vector((0, 1, 0)),
					Vector((0, 0, 1)),
				)
				ticks.merge(self.geometry.lettering.bar(frame=frame, width=length, height=SHOE.tick_width))
		self.geometry.add("shoe-scale", ticks, Finish.DARK_PRINT)
