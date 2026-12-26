"""The working pressure in small dark print under the knob."""

from __future__ import annotations

from geometry import Geometry
from geometry.skins import Skin
from materials.types import Finish

from .constants import PRESSURE_WASHER_SHOTS, RATING


class Rating:
	"""One line of print on the near flank."""

	def __init__(self, geometry: Geometry, skin: Skin) -> None:
		self.geometry = geometry
		self._skin = skin

	def build(self) -> None:
		sheet = self.geometry.lettering.filled(RATING.text, cap_height=RATING.cap_height, align="center")
		step = self.geometry.sheets.sliced(sheet, step=RATING.step)
		printed = self._skin.upright(step, place=RATING.center, shot=PRESSURE_WASHER_SHOTS["hero"])
		self.geometry.add("rating", printed, Finish.DARK_PRINT)
