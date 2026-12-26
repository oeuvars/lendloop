"""The column as one signed field, its front and its back each one long curve."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.splines import Spline
from geometry.types import Field

from .constants import COLUMN


class ColumnForm:
	"""Its sections in plan are superellipses, and it ends inside the base and inside the head."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._sections = Spline(COLUMN.stations, level=False)

	def field(self) -> Field:
		fields = self.geometry.fields
		bottom, top = COLUMN.span

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			front, back, half = self._sections.at(z)
			long = (back - front) / 2
			level = np.abs((x - (front + back) / 2) / long) ** COLUMN.plan + np.abs(y / half) ** COLUMN.plan
			side = (level ** (1 / COLUMN.plan) - 1) * np.minimum(long, half)
			return fields.shared(side, np.maximum(bottom - z, z - top), COLUMN.edge)

		return distance
