"""The rating outside and the scale of litres inside."""

from __future__ import annotations

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Sheet
from materials.types import Finish

from .constants import PRINT, RATING, SCALE, SIDES, TRAY
from .shape import TrayShape
from .wall import SideWall


class Marks:
	"""Prints on the curved side walls."""

	def __init__(self, geometry: Geometry, shape: TrayShape) -> None:
		self.geometry = geometry
		self._shape = shape

	def build(self) -> None:
		self._rating()
		self._scale()

	def _rating(self) -> None:
		near = SideWall(self._shape, sign=SIDES["near"], inner=False)
		words = self._words(RATING.text, RATING.cap_height, x=RATING.x, level=RATING.level, align="center")
		self.geometry.add("rating", self._laid(words, near), Finish.DARK_PRINT)

	def _scale(self) -> None:
		"""Long marks with their numbers and short marks between, on the inside of the far wall."""
		far = SideWall(self._shape, sign=SIDES["far"], inner=True)
		full = TRAY.rim_level - SCALE.below_rim
		for litres in (*SCALE.litres, *SCALE.between):
			level = self._shape.level_holding(litres / SCALE.litres[-1], full=full)
			length = SCALE.mark if litres in SCALE.litres else SCALE.short_mark
			self.geometry.add(f"scale-mark-{litres}", self._laid(self._bar(length, level), far), Finish.DARK_PRINT)
			if litres in SCALE.litres:
				x = SCALE.x + SCALE.mark + SCALE.number_gap
				number = self._words(str(litres), SCALE.cap_height, x=x, level=level, align="left")
				self.geometry.add(f"scale-number-{litres}", self._laid(number, far), Finish.DARK_PRINT)

	def _words(self, text: str, cap_height: float, *, x: float, level: float, align: str) -> Sheet:
		"""Letters as a sheet in (height, x)."""
		points, faces = self.geometry.lettering.filled(text, cap_height=cap_height, align=align)
		return [(level + up, x + across) for across, up in points], faces

	def _bar(self, length: float, level: float) -> Sheet:
		"""A level mark as a sheet in (height, x)."""
		low, high = level - SCALE.mark_height / 2, level + SCALE.mark_height / 2
		end = SCALE.x + length
		return [(low, SCALE.x), (high, SCALE.x), (high, end), (low, end)], [[0, 1, 2, 3]]

	def _laid(self, sheet: Sheet, wall: SideWall) -> Surface:
		cut = self.geometry.sheets.sliced(sheet, step=PRINT.step)
		return self.geometry.sheets.placed(cut, wall, height=TESSELLATION.print_lift)
