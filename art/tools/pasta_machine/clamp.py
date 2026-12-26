"""The cast C of the table clamp: rounded edges, hollowed sides, a rib along its back and a boss for the screw."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import CLAMP


class Clamp:
	"""One moulding from a signed distance, so that rib and boss grow out of it with fillets."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		room = 2 * CLAMP.cell
		ys = [corner[0] for corner in CLAMP.rib]
		zs = [corner[1] for corner in CLAMP.outline + CLAMP.rib]
		far = max(corner[0] for corner in CLAMP.outline)
		bounds = (
			(-CLAMP.half_width - room, min(ys) - room, min(zs) - room),
			(CLAMP.half_width + room, far + room, max(zs) + room),
		)
		surface = self.geometry.solids.mesh(self._field(), bounds, cell=CLAMP.cell)
		self.geometry.add("clamp", surface, Finish.TURNED_BLACK)

	def _field(self) -> Field:
		fields = self.geometry.fields
		body, rib, web = (fields.outline(list(corners)) for corners in (CLAMP.outline, CLAMP.rib, CLAMP.web))
		boss_radius, boss_low, boss_high = CLAMP.boss

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			casting = fields.shared(body(y, z), np.abs(x) - CLAMP.half_width, CLAMP.edge)
			hollow = np.maximum(web(y, z), CLAMP.web_half - np.abs(x))
			casting = fields.cut(casting, hollow, CLAMP.web_edge)
			spine = fields.shared(rib(y, z), np.abs(x) - CLAMP.rib_half, CLAMP.rib_edge)
			casting = fields.joined(casting, spine, CLAMP.fillet)
			around = np.hypot(x, y - CLAMP.screw_y) - boss_radius
			through = np.maximum(boss_low - z, z - boss_high)
			return fields.joined(casting, fields.shared(around, through, CLAMP.boss_edge), CLAMP.fillet)

		return distance
