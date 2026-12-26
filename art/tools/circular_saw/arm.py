"""The black cast arm from the motor drum to the bevel bracket."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import ARM, MOULDING


class Arm:
	"""A side outline with rolled edges that ends on the skin of the moulding with a seam."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, moulding: Field) -> None:
		fields = self.geometry.fields
		outline = fields.outline(list(ARM.outline))
		near, far = ARM.span

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			part = fields.shared(outline(x, z), np.abs(y - (near + far) / 2) - (far - near) / 2, ARM.edge)
			return fields.cut(part, moulding(x, y, z), ARM.seam_edge)

		room = MOULDING.clearance
		xs, zs = [x for x, _, _ in ARM.outline], [z for _, z, _ in ARM.outline]
		bounds = ((min(xs) - room, near - room, min(zs) - room), (max(xs) + room, far + room, max(zs) + room))
		surface = self.geometry.solids.mesh(distance, bounds, cell=ARM.cell)
		self.geometry.add("arm", surface, Finish.MATTE_BLACK).visible_glossy = False
