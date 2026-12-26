"""The plate under the mixer with the low ring round the foot of the bowl."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.types import Corner, Field

from .constants import BASE, BOWL, MOULDING


class BaseForm:
	"""A plate with round corners in plan and a soft top edge."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def plan(self, inset: float = 0.0) -> list[Corner]:
		"""The corners of the outline in plan, set back by inset."""
		(front, back), half, corner = BASE.span_x, BASE.half_depth - inset, BASE.corner - inset
		return [
			(front + inset, -half, corner),
			(back - inset, -half, corner),
			(back - inset, half, corner),
			(front + inset, half, corner),
		]

	def field(self) -> Field:
		fields = self.geometry.fields
		outline = fields.outline(self.plan())
		bottom, top = BASE.span_z
		upper, lower = BASE.edges
		outer, inner = BASE.ring
		ring_top = top + BASE.ring_height

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			edge = np.where(z > (bottom + top) / 2, upper, lower)
			plate = fields.shared(outline(x, y), np.maximum(bottom - z, z - top), edge)
			band = np.abs(np.hypot(x - BOWL.x, y) - (outer + inner) / 2) - (outer - inner) / 2
			ring = fields.shared(band, np.maximum(top - BASE.ring_height - z, z - ring_top), BASE.ring_edge)
			return fields.joined(plate, ring, MOULDING.ring_fillet)

		return distance
