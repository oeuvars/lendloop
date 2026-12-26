"""The solid of one tank, rounded at its front and almost square where it sits in its recess."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.types import Field

from .constants import TankDimensions


class Tanks:
	"""Draws a tank from its side outline, over (a, y, h)."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def solid(self, tank: TankDimensions) -> Field:
		side = self.geometry.fields.outline(list(tank.outline))
		fields = self.geometry.fields
		rounded, seated = tank.seated_from

		def field(a: np.ndarray, y: np.ndarray, h: np.ndarray) -> np.ndarray:
			held = fields.eased(a, start=rounded, end=seated)
			edge = tank.edge + (tank.seated_edge - tank.edge) * held
			return fields.shared(side(a, h), np.abs(y) - tank.half_width, edge)

		return field
