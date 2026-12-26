"""The flat beater of cast aluminium."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import PADDLE, RAIL
from .stem import Stem


class Paddle:
	"""A shield with a middle bar, every edge so round that light rolls over its members."""

	def __init__(self, geometry: Geometry, stem: Stem) -> None:
		self.geometry = geometry
		self._stem = stem

	def build(self) -> None:
		foot = Vector((PADDLE.x, RAIL.middle_y, RAIL.floor))
		half = max(x for x, _, _ in PADDLE.outline)
		top = max(height for _, height, _ in PADDLE.outline)
		room = PADDLE.thickness
		bounds = (
			(foot.x - half - room, foot.y - room, foot.z - room),
			(foot.x + half + room, foot.y + room, foot.z + top + room),
		)
		surface = self.geometry.solids.mesh(self._field(foot), bounds, cell=PADDLE.cell)
		self.geometry.add("paddle", surface, Finish.SATIN_ALUMINIUM)
		up = Vector((0.0, 0.0, 1.0))
		self._stem.build("paddle", foot=foot + up * PADDLE.collar, end=foot.z + PADDLE.height)

	def _field(self, foot: Vector) -> Field:
		fields = self.geometry.fields
		outline = fields.outline(list(PADDLE.outline))
		opening = fields.outline(list(PADDLE.opening))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			u, v = x - foot.x, z - foot.z
			holes = np.minimum(opening(u, v), opening(-u, v))
			flat = fields.cut(outline(u, v), holes, 0.0)
			return fields.shared(flat, np.abs(y - foot.y) - PADDLE.thickness / 2, PADDLE.edge)

		return distance
