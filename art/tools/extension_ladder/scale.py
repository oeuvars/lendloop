"""The scale in metres on the near stile of the fly."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.types import Extrusion, Sheet
from materials.types import Finish

from .constants import FLY, GUIDE, SCALE, SIDES
from .stiles import Stiles


class Scale:
	"""A mark every tenth of a metre along the lower edge and a number over each whole one, as on a tape.

	A mark says how long the ladder is when it stands at the lower edge of the
	clamp at the head of the base, the way one reads a slide rule. The print lies
	on the crowned face. In its sheets u runs up the face and v along the stile.
	"""

	def __init__(self, geometry: Geometry, stiles: Stiles) -> None:
		self.geometry = geometry
		self._stiles = stiles

	def build(self) -> None:
		numbers = dict(SCALE.numbers)
		shortest, longest = SCALE.ends
		for index in range(round((longest - shortest) / SCALE.step) + 1):
			length = shortest + index * SCALE.step
			text = numbers.get(length)
			self._mark(f"scale-mark-{index}", self._position(length), long=text is not None)
			if text:
				self._number(f"scale-number-{index}", text, self._position(length))

	def _position(self, length: float) -> float:
		"""Where along X the mark of a length lies on the fly as it is run out."""
		run_out = (length - SCALE.closed) * SCALE.metre
		return FLY.start + GUIDE.head_span[0] - run_out

	def _mark(self, name: str, x: float, *, long: bool) -> None:
		low, high = SCALE.long if long else SCALE.short
		half = SCALE.widths[0 if long else 1] / 2
		corners = [(low, x - half), (low, x + half), (high, x + half), (high, x - half)]
		self._print(name, (corners, [[0, 1, 2, 3]]))

	def _number(self, name: str, text: str, x: float) -> None:
		lettering = self.geometry.lettering
		# The figure stands over the mark and a unit follows it, or the mark would read as a comma between them.
		figure, _ = lettering.filled(text.split()[0], cap_height=SCALE.cap_height, align="center")
		start = x + min(right for right, _ in figure)
		points, faces = lettering.filled(text, cap_height=SCALE.cap_height, align="left")
		self._print(name, ([(SCALE.number_level + up, start + right) for right, up in points], faces))

	def _print(self, name: str, sheet: Sheet) -> None:
		"""Lays a sheet of (height from the middle of the face, position along X) on the near fly stile."""
		outline = self._stiles.outline()
		path = sorted((point for point in outline if point.ny < -SCALE.face), key=lambda point: point.x)
		onto = Extrusion(self._stiles.frame(FLY, SIDES["near"]), tuple(path))
		heights = [point.x for point in path]
		points, faces = sheet
		along = [(float(np.interp(height, heights, onto.stations)), x) for height, x in points]
		sliced = self.geometry.sheets.sliced((along, faces), step=TESSELLATION.print_step)
		self.geometry.add(
			name, self.geometry.sheets.placed(sliced, onto, height=TESSELLATION.print_lift), Finish.DARK_PRINT
		)
