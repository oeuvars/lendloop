"""The crowned lever cap with its keyhole and the slotted screw that holds it."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field
from materials.types import Finish

from .constants import CAP
from .slope import Slope


class LeverCap:
	"""Meshed on the slope's own axes, so that its crown and keyhole lie true to the iron."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		self._cap()
		self._screw()

	def field(self) -> Field:
		"""The signed distance of the cap over (u, v, n)."""
		fields = self.geometry.fields
		outline = fields.outline(list(CAP.outline))
		slot_length, slot_width = CAP.slot
		start, end, half = CAP.keyhole, CAP.keyhole + slot_length, slot_width / 2
		slot = fields.outline(
			[
				(start, -half, CAP.slot_corner),
				(end, -half, CAP.slot_corner),
				(end, half, CAP.slot_corner),
				(start, half, CAP.slot_corner),
			]
		)

		def distance(u: np.ndarray, v: np.ndarray, n: np.ndarray) -> np.ndarray:
			top = self._top(v)
			cap = fields.shared(outline(u, v), n - top, CAP.edge)
			cap = fields.shared(cap, CAP.underside - n, CAP.small_edge)
			disc = np.hypot(u - CAP.keyhole, v) - CAP.keyhole_radius
			hole = fields.shared(
				fields.joined(disc, slot(u, v), CAP.slot_fillet), top - CAP.seat - n, CAP.small_edge
			)
			return fields.cut(cap, hole, CAP.small_edge)

		return distance

	def _top(self, v: np.ndarray | float) -> np.ndarray | float:
		"""Height of the crowned face over the slope, across the cap."""
		return CAP.edge_top + CAP.crown * (1.0 - (v / CAP.crown_half_width) ** 2)

	def _cap(self) -> None:
		room = CAP.clearance
		along = [u for u, _, _ in CAP.outline]
		across = max(abs(v) for _, v, _ in CAP.outline)
		bounds = (
			(min(along) - room, -across - room, CAP.underside - room),
			(max(along) + room, across + room, CAP.edge_top + CAP.crown + room),
		)
		surface = self.geometry.solids.mesh(self.field(), bounds, cell=CAP.cell)
		self.geometry.add("cap", self._slope.placed(surface, self._slope.face), Finish.SATIN_STEEL)

	def _screw(self) -> None:
		"""A flat pan head in the round of the keyhole."""
		radius = CAP.screw_radius
		top = float(self._top(0.0)) - CAP.screw_sink
		floor = float(self._top(0.0)) - CAP.seat
		room = 3 * CAP.screw_cell
		bounds = (
			(CAP.keyhole - radius - room, -radius - room, floor - 2 * room),
			(CAP.keyhole + radius + room, radius + room, top + room),
		)
		surface = self.geometry.solids.mesh(self._head(floor, top), bounds, cell=CAP.screw_cell)
		self.geometry.add("cap-screw", self._slope.placed(surface, self._slope.face), Finish.SATIN_STEEL)

	def _head(self, floor: float, top: float) -> Field:
		fields = self.geometry.fields
		width, depth = CAP.screw_slot
		turn = radians(CAP.screw_turn_deg)

		def distance(u: np.ndarray, v: np.ndarray, n: np.ndarray) -> np.ndarray:
			disc = np.hypot(u - CAP.keyhole, v) - CAP.screw_radius
			# Sunk below the floor of the seat, so that the two do not lie on each other.
			head = fields.shared(disc, np.maximum(n - top, floor - CAP.screw_edge - n), CAP.screw_edge)
			across = v * cos(turn) - (u - CAP.keyhole) * sin(turn)
			slot = np.maximum(np.abs(across) - width / 2, top - depth - n)
			return fields.cut(head, slot, CAP.screw_slot_edge)

		return distance
