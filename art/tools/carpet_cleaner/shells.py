"""Thin walls of clear plastic round a solid."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Bounds, Field


class Shells:
	"""Meshes the outer and the inner face of a wall apart, so that a thin wall needs no fine grid."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def mesh(self, field: Field, bounds: Bounds, *, wall: float, cell: float) -> Surface:
		"""The wall that lies within the solid of the field. The normals of its inner face point into the hollow."""

		def hollow(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return -(field(x, y, z) + wall)

		surface = self.geometry.solids.mesh(field, bounds, cell=cell)
		surface.merge(self.geometry.solids.mesh(hollow, bounds, cell=cell))
		return surface
