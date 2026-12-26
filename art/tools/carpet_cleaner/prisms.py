"""Rounded blocks drawn from their side outlines, as fields."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.types import Field


class Prisms:
	"""An outline seen from the side, given a half width along Y and rounded between the flanks and the faces."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def upright(self, outline: tuple[tuple[float, ...], ...], *, half_width: float, edge: float) -> Field:
		"""The field of the block, over (x, y, z) with the outline in (x, z), or over (a, y, h) alike."""
		side = self.geometry.fields.outline(list(outline))
		shared = self.geometry.fields.shared

		def field(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return shared(side(x, z), np.abs(y) - half_width, edge)

		return field
