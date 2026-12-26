"""The body as one signed field: a tall pebble whose front, back and flanks are each one long curve."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.splines import Spline
from geometry.types import Bounds, Field

from .constants import BODY, MOULDING


class BodyForm:
	"""Superellipses in plan under a low dome. It also says how high the top is, for what lies on it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._sections = Spline(BODY.stations, level=False)

	@property
	def bounds(self) -> Bounds:
		room = MOULDING.clearance
		front = min(row[1] for row in BODY.stations)
		back = max(row[2] for row in BODY.stations)
		half = max(row[3] for row in BODY.stations)
		return (
			(front - room, -half - room, BODY.bottom - room),
			(back + room, half + room, BODY.top + room),
		)

	def field(self) -> Field:
		"""The signed distance of the whole body."""
		fields = self.geometry.fields

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			front, back, half = self._sections.at(z)
			long = (back - front) / 2
			level = np.abs((x - (front + back) / 2) / long) ** BODY.plan + np.abs(y / half) ** BODY.plan
			side = (level ** (1 / BODY.plan) - 1) * np.minimum(long, half)
			domed = fields.shared(side, z - self.top(x, y), BODY.top_edge)
			return fields.shared(domed, BODY.bottom - z, BODY.bottom_edge)

		return distance

	def top(self, x: np.ndarray | float, y: np.ndarray | float) -> np.ndarray:
		"""Height of the dome over a place, before the edge rolls into the sides."""
		along, across = BODY.fall
		return BODY.top - along * (x - BODY.crest) ** 2 - across * y**2
