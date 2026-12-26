"""The black lower guard, swung back, with its lever."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import ARBOR, LOWER_GUARD, MOULDING


class LowerGuard:
	"""A crescent that is a U across, open toward the axis, and a paddle on its near side."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		inner, outer = LOWER_GUARD.radii
		low, high = (radians(degrees) for degrees in LOWER_GUARD.span_deg)
		near, far = LOWER_GUARD.sides
		room = MOULDING.clearance
		bounds = (
			(ARBOR.x + inner * cos(low) - outer * 0.25, near - room, ARBOR.z + outer * sin(low) - room),
			(ARBOR.x + outer + room, far + room, ARBOR.z + outer * sin(high) + room),
		)
		crescent = self.geometry.solids.mesh(self._crescent(), bounds, cell=LOWER_GUARD.cell)
		self.geometry.add("lower-guard", crescent, Finish.MATTE_BLACK).visible_glossy = False
		self._lever()

	def _crescent(self) -> Field:
		fields = self.geometry.fields
		inner, outer = LOWER_GUARD.radii
		low, high = (radians(degrees) for degrees in LOWER_GUARD.span_deg)
		near, far = LOWER_GUARD.sides
		room_near, room_far = LOWER_GUARD.room

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			u, v = x - ARBOR.x, z - ARBOR.z
			reach = np.hypot(u, v)
			ring = np.abs(reach - (inner + outer) / 2) - (outer - inner) / 2
			past_end = v * cos(high) - u * sin(high)
			before_start = u * sin(low) - v * cos(low)
			side = fields.shared(ring, np.maximum(past_end, before_start), LOWER_GUARD.end_round)
			solid = fields.shared(side, np.abs(y - (near + far) / 2) - (far - near) / 2, LOWER_GUARD.edge)
			hollow = fields.shared(
				reach - (outer - LOWER_GUARD.wall),
				np.abs(y - (room_near + room_far) / 2) - (room_far - room_near) / 2,
				LOWER_GUARD.room_edge,
			)
			return fields.cut(solid, hollow, LOWER_GUARD.room_edge)

		return distance

	def _lever(self) -> None:
		"""A round end on a short stem, out past the blade guard."""
		fields = self.geometry.fields
		angle = radians(LOWER_GUARD.lever_deg)
		start, end = LOWER_GUARD.lever_reach
		stem, knob = LOWER_GUARD.lever_radii
		near, far = LOWER_GUARD.lever_sides
		along = (cos(angle), sin(angle))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			u, v = x - ARBOR.x, z - ARBOR.z
			out = u * along[0] + v * along[1]
			beside = v * along[0] - u * along[1]
			line = np.hypot(out - np.clip(out, start, end), beside) - stem
			side = fields.joined(line, np.hypot(out - end, beside) - knob, stem)
			return fields.shared(side, np.abs(y - (near + far) / 2) - (far - near) / 2, LOWER_GUARD.edge)

		room = MOULDING.clearance + knob
		ends = [(ARBOR.x + reach * along[0], ARBOR.z + reach * along[1]) for reach in (start, end)]
		bounds = (
			(ends[0][0] - room, near - MOULDING.clearance, ends[0][1] - room),
			(ends[1][0] + room, far + MOULDING.clearance, ends[1][1] + room),
		)
		lever = self.geometry.solids.mesh(distance, bounds, cell=LOWER_GUARD.cell)
		self.geometry.add("lower-guard-lever", lever, Finish.MATTE_BLACK).visible_glossy = False
