"""The black casting that carries the iron, with its rib."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import FROG


class Frog:
	"""One moulding of the block under the iron and the rib along its back."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		room = FROG.clearance
		corners = (*FROG.side, *FROG.rib)
		bounds = (
			(min(x for x, _, _ in corners) - room, -FROG.width / 2 - room, min(z for _, z, _ in corners) - room),
			(max(x for x, _, _ in corners) + room, FROG.width / 2 + room, max(z for _, z, _ in corners) + room),
		)
		surface = self.geometry.solids.mesh(self.field(), bounds, cell=FROG.cell)
		self.geometry.add("frog", surface, Finish.MATTE_BLACK)

	def field(self) -> Field:
		"""The signed distance of the frog."""
		fields = self.geometry.fields
		side = fields.outline(list(FROG.side))
		rib = fields.outline(list(FROG.rib))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			block = fields.shared(side(x, z), np.abs(y) - FROG.width / 2, FROG.edge)
			spine = fields.shared(rib(x, z), np.abs(y) - FROG.rib_width / 2, FROG.edge)
			return fields.joined(block, spine, FROG.rib_fillet)

		return distance
