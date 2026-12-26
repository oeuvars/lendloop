"""The lateral lever that squares the iron."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import SIDE_LEVER
from .slope import Slope


class SideLever:
	"""A flat steel tongue with a round end, which shows past the head of the iron."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		room = SIDE_LEVER.clearance
		back, front = SIDE_LEVER.depth
		radius = SIDE_LEVER.head_radius
		bounds = (
			(SIDE_LEVER.start - room, -radius - room, back - room),
			(SIDE_LEVER.head + radius + room, radius + room, front + room),
		)
		surface = self.geometry.solids.mesh(self.field(), bounds, cell=SIDE_LEVER.cell)
		self.geometry.add("side-lever", self._slope.placed(surface, self._slope.face), Finish.SATIN_STEEL)

	def field(self) -> Field:
		"""The signed distance of the lever over (u, v, n)."""
		fields = self.geometry.fields
		start, head, half = SIDE_LEVER.start, SIDE_LEVER.head, SIDE_LEVER.width / 2
		tongue = fields.outline(
			[
				(start, -half, SIDE_LEVER.corner),
				(head, -half, SIDE_LEVER.corner),
				(head, half, SIDE_LEVER.corner),
				(start, half, SIDE_LEVER.corner),
			]
		)
		back, front = SIDE_LEVER.depth

		def distance(u: np.ndarray, v: np.ndarray, n: np.ndarray) -> np.ndarray:
			end = np.hypot(u - head, v) - SIDE_LEVER.head_radius
			flat = fields.joined(tongue(u, v), end, SIDE_LEVER.fillet)
			return fields.shared(flat, np.maximum(n - front, back - n), SIDE_LEVER.edge)

		return distance
