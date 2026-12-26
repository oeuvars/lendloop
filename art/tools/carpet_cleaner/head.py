"""The off-white moulding of the floor head and the part line round it."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.seams import Seams
from geometry.types import Bounds, Field
from materials.types import Finish

from .constants import HEAD, JOINT, PART_SEAM
from .joint import Joint
from .prisms import Prisms


class Head:
	"""Meshes the low block that carries the wheels and seats the drum of the joint."""

	def __init__(self, geometry: Geometry, prisms: Prisms, joint: Joint) -> None:
		self.geometry = geometry
		self._prisms = prisms
		self._seams = Seams(PART_SEAM)
		self._joint = joint

	def build(self) -> None:
		block = self._prisms.upright(HEAD.outline, half_width=HEAD.half_width, edge=HEAD.edge)
		seat, cut = self._joint.seat(), self.geometry.fields.cut

		def field(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return cut(block(x, y, z), seat(x, y, z), JOINT.seat[1])

		room = HEAD.cell * 2
		x_values = [corner[0] for corner in HEAD.outline]
		z_values = [corner[1] for corner in HEAD.outline]
		bounds = (
			(min(x_values) - room, -HEAD.half_width - room, min(z_values) - room),
			(max(x_values) + room, HEAD.half_width + room, max(z_values) + room),
		)
		skin = self.geometry.solids.mesh(field, bounds, cell=HEAD.cell)

		def above(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return z - HEAD.line

		def below(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return HEAD.line - z

		for name, side in (("head", above), ("head-foot", below)):
			part, _ = self._seams.kept(skin, solid=field, side=side)
			self.geometry.add(name, part, Finish.OFF_WHITE_PLASTIC)
		self._floor(field, bounds)

	def _floor(self, field: Field, bounds: Bounds) -> None:
		"""The off-white floor behind the gap of the part line."""
		room = HEAD.line_cell * 2

		def floor(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.maximum(field(x, y, z) + HEAD.line_inset, np.abs(z - HEAD.line) - HEAD.line_reach)

		(low_x, low_y, _), (high_x, high_y, _) = bounds
		low, high = HEAD.line - HEAD.line_reach - room, HEAD.line + HEAD.line_reach + room
		slab = ((low_x, low_y, low), (high_x, high_y, high))
		surface = self.geometry.solids.mesh(floor, slab, cell=HEAD.line_cell)
		part = self.geometry.add("head-line-floor", surface, Finish.OFF_WHITE_PLASTIC)
		part.visible_glossy = False
