"""The off-white moulding of motor housing and rear loop, parted along its middle, with the dot grille."""

from __future__ import annotations

from collections.abc import Callable

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Bounds, Field, Frame, Pocket
from materials.types import Finish

from .constants import LOOP, MOTOR, MOULDING, NOSE, SLOTS, VENTS


class Moulding:
	"""Meshes the one field of both volumes in two shells and cuts the grille into the camera's one."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		solids = self.geometry.solids
		parted = solids.parted(
			self.field(),
			self._bounds,
			cell=MOULDING.cell,
			axis=1,
			at=0.0,
			gap=MOULDING.gap,
			edge=MOULDING.gap_edge,
			depth=MOULDING.gap_depth,
		)
		grille = solids.recess(parted.near, self._flank, span=VENTS.field, pockets=self._pockets())
		for name, surface, finish in (
			("nose-lining", self._lining(), Finish.MATTE_BLACK),
			("slot-floors", self._slot_floors(), Finish.MATTE_BLACK),
			("body-near", parted.near, Finish.OFF_WHITE_PLASTIC),
			("body-grille", grille.sheet, Finish.OFF_WHITE_PLASTIC),
			("body-far", parted.far, Finish.OFF_WHITE_PLASTIC),
			("body-core", parted.core, Finish.OFF_WHITE_PLASTIC),
			("vent-walls", grille.floors, Finish.MATTE_BLACK),
		):
			self.geometry.add(name, surface, finish)

	def _lining(self) -> Surface:
		"""The black walls and back of the slot in the nose, seen from inside."""
		path = self.geometry.paths.rounded(list(NOSE.outline))
		front, back = NOSE.lining
		inset = NOSE.lining_inset
		surface = Surface()
		rings = [
			[
				surface.vertex(Vector((x, p.x - p.nx * inset, p.y - p.ny * inset)), Vector((0.0, -p.nx, -p.ny)))
				for p in path
			]
			for x in (front, back)
		]
		surface.bridge(rings[0], rings[1])
		surface.face(
			[
				surface.vertex(Vector((back, p.x - p.nx * inset, p.y - p.ny * inset)), Vector((-1.0, 0.0, 0.0)))
				for p in path
			]
		)
		return surface

	def _slot_plan(self) -> Callable[[np.ndarray, np.ndarray], np.ndarray]:
		"""The three slots as seen from above."""
		fields = self.geometry.fields
		half_width, half_length = SLOTS.width / 2, SLOTS.half_length
		outlines = [
			fields.outline(
				[
					(x - half_width, -half_length, half_width),
					(x + half_width, -half_length, half_width),
					(x + half_width, half_length, half_width),
					(x - half_width, half_length, half_width),
				]
			)
			for x in SLOTS.at
		]

		def distance(x: np.ndarray, y: np.ndarray) -> np.ndarray:
			return np.minimum.reduce([outline(x, y) for outline in outlines])

		return distance

	def _slot_floors(self) -> Surface:
		"""What lies deeper than the floor under each slot, which shows black at its bottom."""
		fields = self.geometry.fields
		body, plan = self._volumes(), self._slot_plan()

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			deep = np.maximum(body(x, y, z) + SLOTS.floor, -(body(x, y, z) + 2 * SLOTS.floor))
			return np.maximum(np.maximum(deep, plan(x, y) - SLOTS.lip / 2), SLOTS.above - z)

		room = SLOTS.room_cells * SLOTS.cell
		top = max(z for _, z, _ in MOTOR.outline)
		bounds = (
			(min(SLOTS.at) - SLOTS.width, -SLOTS.half_length - room, SLOTS.above - room),
			(max(SLOTS.at) + SLOTS.width, SLOTS.half_length + room, top + room),
		)
		return self.geometry.solids.mesh(distance, bounds, cell=SLOTS.cell)

	@property
	def _flank(self) -> Frame:
		"""The flat of the camera's flank, where u is X, v is Z and w leaves the housing."""
		return Frame(
			Vector((0.0, -MOTOR.half, 0.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)

	def _pockets(self) -> list[Pocket]:
		(x, z), (across, up), (columns, rows) = VENTS.start, VENTS.pitch, VENTS.count
		return [
			Pocket(
				self.geometry.paths.circle((x + column * across, z + row * up), VENTS.radius, segments=VENTS.segments),
				depth=VENTS.depth,
				lip=VENTS.lip,
			)
			for row in range(rows)
			for column in range(columns)
		]

	@property
	def _bounds(self) -> Bounds:
		room = MOULDING.clearance
		corners = [*MOTOR.outline, *LOOP.outline]
		return (
			(min(x for x, _, _ in corners) - room, -MOTOR.half - room, min(z for _, z, _ in corners) - room),
			(max(x for x, _, _ in corners) + room, MOTOR.half + room, max(z for _, z, _ in corners) + room),
		)

	def motor(self) -> Field:
		"""The signed distance of the motor housing, narrower toward its front."""
		fields = self.geometry.fields
		side = fields.outline(list(MOTOR.outline))
		start, end = MOTOR.widening

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			half = MOTOR.front_half + (MOTOR.half - MOTOR.front_half) * fields.eased(x, start=start, end=end)
			return fields.shared(side(x, z), np.abs(y) - half, MOTOR.edge)

		return distance

	def field(self) -> Field:
		"""The signed distance of the whole moulding with its slots."""
		fields = self.geometry.fields
		body, plan = self._volumes(), self._slot_plan()
		nose = fields.outline(list(NOSE.outline))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			skin = body(x, y, z)
			slot = fields.shared(nose(y, z), x - NOSE.end, 0.0)
			cut = fields.cut(skin, slot, NOSE.lip)
			top = np.maximum(np.maximum(plan(x, y), -(skin + SLOTS.depth)), SLOTS.above - z)
			return fields.cut(cut, top, SLOTS.lip / 2)

		return distance

	def _volumes(self) -> Field:
		"""The signed distance of motor and loop grown into each other, before anything is cut."""
		fields = self.geometry.fields
		motor = self.motor()
		outer = fields.outline(list(LOOP.outline))
		hole = fields.outline(list(LOOP.hole))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			loop = fields.shared(fields.cut(outer(x, z), hole(x, z), 0.0), np.abs(y) - LOOP.half, LOOP.edge)
			body = fields.joined(motor(x, y, z), loop, MOULDING.fillet)
			return fields.cut(body, hole(x, z), LOOP.hole_edge)

		return distance
