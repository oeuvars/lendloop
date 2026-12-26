"""The black grip pad round the rear bar of the loop."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Bounds, Field
from materials.types import Finish

from .constants import LOOP, PAD


class Pad:
	"""Swells the moulding by the height of the pad and keeps what lies over the rear bar."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, moulding: Field) -> None:
		fields = self.geometry.fields
		region = fields.outline(list(PAD.region))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(moulding(x, y, z) - PAD.proud, region(x, z), PAD.edge)

		surface = self.geometry.solids.mesh(distance, self._bounds, cell=PAD.cell)
		self.geometry.add("grip-pad", surface, Finish.MATTE_BLACK)

	@property
	def _bounds(self) -> Bounds:
		room = PAD.proud + PAD.room_cells * PAD.cell
		rear = max(x for x, _, _ in LOOP.outline)
		low, high = (pick(z for _, z, _ in PAD.region) for pick in (min, max))
		front = min(x for x, _, _ in PAD.region)
		return ((front - room, -LOOP.half - room, low - room), (rear + room, LOOP.half + room, high + room))
