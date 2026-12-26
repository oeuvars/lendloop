"""The head as one signed field: superellipse sections that change along X and close softly at both ends."""

from __future__ import annotations

import numpy as np

from geometry.splines import Spline
from geometry.types import Field

from .constants import HEAD


class HeadForm:
	"""Its top is one long curve, highest over the column, and its flanks fall away without a flat."""

	def __init__(self) -> None:
		self._sections = Spline(HEAD.stations, level=False)

	def field(self) -> Field:
		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			underside, top, half = self._sections.at(x)
			waist = underside + (top - underside) * HEAD.waist
			rise = z - waist
			upper = rise > 0
			tall = np.where(upper, top - waist, waist - underside)
			power = np.where(upper, HEAD.above, HEAD.below)
			level = np.abs(y / half) ** HEAD.across + np.abs(rise / tall) ** power + self._closed(x)
			return (level ** (1 / HEAD.across) - 1) * half

		return distance

	def _closed(self, x: np.ndarray) -> np.ndarray:
		"""What the two ends take from the section, nothing along the middle and all of it at a tip."""
		(nose, nose_length, nose_power), (back, back_length, back_power) = HEAD.nose, HEAD.back
		front = np.maximum(nose + nose_length - x, 0.0) / nose_length
		rear = np.maximum(x - back + back_length, 0.0) / back_length
		return front**nose_power + rear**back_power
