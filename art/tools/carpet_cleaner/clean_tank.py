"""The clear tank for clean water, with its level lines and the word on its near flank."""

from __future__ import annotations

from math import ceil

from geometry import Geometry
from geometry.skins import Skin
from geometry.types import Sheet
from materials.types import Finish

from .constants import CLEAN_TANK, MARKS
from .lean import Lean
from .shells import Shells
from .tanks import Tanks


class CleanTank:
	"""Meshes the empty tank as a shell and lays its marks on the flank."""

	def __init__(self, geometry: Geometry, lean: Lean, shells: Shells, tanks: Tanks) -> None:
		self.geometry = geometry
		self._lean = lean
		self._shells = shells
		self._tanks = tanks

	def build(self) -> None:
		solid = self._tanks.solid(CLEAN_TANK)
		field = self._lean.field(solid)
		bounds = self._lean.bounds(CLEAN_TANK.outline, CLEAN_TANK.half_width, room=CLEAN_TANK.cell * 2)
		surface = self._shells.mesh(field, bounds, wall=CLEAN_TANK.wall, cell=CLEAN_TANK.cell)
		self.geometry.add("clean-tank", surface, Finish.CLEAR_PLASTIC)
		self._marks(Skin(field, bounds))

	def _marks(self, skin: Skin) -> None:
		for index, (height, length) in enumerate(zip(MARKS.heights, MARKS.lengths)):
			sheet = self._bar((MARKS.start, height), length, MARKS.width)
			self.geometry.add(f"clean-tank-line-{index}", skin.draped(self._turned(sheet)), Finish.DARK_PRINT)
		lettering = self.geometry.lettering
		points, faces = lettering.filled(MARKS.text, cap_height=MARKS.cap_height, align="center")
		a, h = MARKS.word
		sheet = ([(a + x, h + y) for x, y in points], faces)
		sheet = self.geometry.sheets.sliced(sheet, step=MARKS.step)
		self.geometry.add("clean-tank-word", skin.draped(self._turned(sheet)), Finish.DARK_PRINT)

	def _bar(self, start: tuple[float, float], length: float, width: float) -> Sheet:
		"""A level line as a strip of quads, short enough to follow the flank."""
		a, h = start
		pieces = ceil(length / MARKS.step)
		points = [(a + length * step / pieces, h + side * width / 2) for step in range(pieces + 1) for side in (-1, 1)]
		faces = [[2 * step, 2 * step + 2, 2 * step + 3, 2 * step + 1] for step in range(pieces)]
		return points, faces

	def _turned(self, sheet: Sheet) -> Sheet:
		"""A sheet given in (a, h) as the (x, z) places of its points."""
		points, faces = sheet
		return [self._lean.flank(a, h) for a, h in points], faces
