"""The off-white moulding of drum, hand loop, foot and knob boss, with its pad and the grille of the motor."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.seams import Seams
from geometry.surface import Surface
from geometry.types import Bounds, Field
from materials.types import Finish

from .constants import BOSS, DRUM, FOOT, LOOP, MOULDING, PAD, SEAM
from .vents import Vents


class Moulding:
	"""Meshes the one field of the moulding and parts it into its two shells and the pad."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._seam = Seams(SEAM)
		self._vents = Vents(geometry)

	def build(self) -> None:
		solids = self.geometry.solids
		field = self.field()
		skin = solids.mesh(field, self._bounds, cell=MOULDING.cell)
		pad = self.geometry.fields.outline(list(PAD.region))

		def near(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(MOULDING.part_y - y, pad(x, z))

		holes = self._vents.outside()

		def far(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(np.minimum(y - MOULDING.part_y, pad(x, z)), holes(x, y, z))

		def inlay(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.broadcast_to(-pad(x, z), np.broadcast_shapes(x.shape, y.shape, z.shape))

		def core(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return field(x, y, z) + MOULDING.core_inset

		for name, side, finish in (
			("body-near", near, Finish.OFF_WHITE_PLASTIC),
			("body-far", far, Finish.OFF_WHITE_PLASTIC),
			("body-pad", inlay, Finish.MATTE_BLACK),
		):
			part, lining = self._seam.kept(skin, solid=field, side=side, holes=holes if side is far else None)
			self._add(name, part, finish)
			if lining.faces:
				self._add("vent-walls", lining, Finish.MATTE_BLACK)
		self._vents.build()
		self._add("body-core", solids.mesh(core, self._bounds, cell=MOULDING.core_cell), Finish.OFF_WHITE_PLASTIC)

	def _add(self, name: str, surface: Surface, finish: Finish) -> None:
		part = self.geometry.add(name, surface, finish)
		# The unlit underside, mirrored in the shoe, would cloud the aluminium.
		part.visible_glossy = False

	@property
	def _bounds(self) -> Bounds:
		room = MOULDING.clearance
		top = max(z for _, z, _ in LOOP.outline)
		front = BOSS.end[0] - BOSS.radius
		low = DRUM.center[1] - DRUM.radius
		return (
			(front - room, min(FOOT.span_y[0], DRUM.span[0]) - room, low - room),
			(FOOT.span_x[1] + room, DRUM.span[1] + room, top + room),
		)

	def field(self) -> Field:
		"""The signed distance of the whole moulding."""
		fields = self.geometry.fields
		drum, loop, foot, boss = self._drum(), self.loop(), self._foot(), self._boss()

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			body = fields.joined(drum(x, y, z), loop(x, y, z), MOULDING.drum_fillet)
			body = fields.joined(body, foot(x, y, z), MOULDING.foot_fillet)
			return fields.joined(body, boss(x, y, z), MOULDING.boss_fillet)

		return distance

	def loop(self) -> Field:
		"""The signed distance of the hand loop alone, on which the trigger sits."""
		fields = self.geometry.fields
		outer = fields.outline(list(LOOP.outline))
		hole = fields.outline(list(LOOP.hole))
		near, far = LOOP.span

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			ring = fields.cut(outer(x, z), hole(x, z), 0.0)
			return fields.shared(ring, np.abs(y - (near + far) / 2) - (far - near) / 2, LOOP.roll)

		return distance

	def _drum(self) -> Field:
		fields = self.geometry.fields
		center_x, center_z = DRUM.center
		near, far = DRUM.span
		first, last = DRUM.edges
		low, high = DRUM.edge_blend

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			edge = first + (last - first) * fields.eased(y, start=low, end=high)
			round_side = np.hypot(x - center_x, z - center_z) - DRUM.radius
			return fields.shared(round_side, np.maximum(near - y, y - far), edge)

		return distance

	def _foot(self) -> Field:
		fields = self.geometry.fields
		(front, rear), (near, far), (low, high) = FOOT.span_x, FOOT.span_y, FOOT.span_z
		plan = fields.outline(
			[(front, near, FOOT.corner), (rear, near, FOOT.corner), (rear, far, FOOT.corner), (front, far, FOOT.corner)]
		)

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(plan(x, y), np.maximum(low - z, z - high), FOOT.edge)

		return distance

	def _boss(self) -> Field:
		fields = self.geometry.fields
		start, end = Vector(BOSS.start), Vector(BOSS.end)
		axis = (end - start).normalized()
		length = (end - start).length

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			dx, dy, dz = x - start.x, y - start.y, z - start.z
			along = dx * axis.x + dy * axis.y + dz * axis.z
			across = np.sqrt(np.maximum(dx * dx + dy * dy + dz * dz - along * along, 0.0))
			return fields.shared(across - BOSS.radius, np.maximum(-along, along - length), BOSS.edge)

		return distance
