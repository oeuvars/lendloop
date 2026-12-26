"""The oval section of the wooden handle at every place along it."""

from __future__ import annotations

import numpy as np

from geometry.splines import Spline

from .constants import HANDLE


class Section:
	"""A spline through the stations that runs level at both ends and holds beyond them."""

	def __init__(self) -> None:
		self._spline = Spline(HANDLE.stations, level=True)

	def half_axes(self, x: np.ndarray | float) -> tuple[np.ndarray, np.ndarray]:
		"""Half sizes along Z and along Y at x."""
		up, deep = self._spline.at(x)
		return up, deep
