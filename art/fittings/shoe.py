"""The shoe of a saw: a pressed sheet with a tray round it, whose front curls up."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Corner, Field, PlanarField
from materials.types import Finish

from .types import ShoeSpec


class Shoe:
	"""One skin from a field. The section across, sheared upward along X where the front curls."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: ShoeSpec) -> None:
		room = 2 * spec.cell
		low, high = spec.sides
		bounds = (
			(spec.front - room, low - room, -room),
			(spec.rear + room, high + room, spec.thickness + spec.wall + spec.lift),
		)
		surface = self.geometry.solids.mesh(self._field(spec), bounds, cell=spec.cell)
		self.geometry.add("shoe", surface, Finish.SATIN_ALUMINIUM)

	def _field(self, spec: ShoeSpec) -> Field:
		"""The sole with its slot, joined to the walls of a tray that run out into the curl."""
		fields = self.geometry.fields
		slotted, whole = self._sole(spec), self._plan(spec, front=spec.front, rear=spec.rear)
		# The inside of the tray reaches a sheet past the front end, which leaves that end open.
		inner = self._plan(spec, front=spec.front - spec.thickness, rear=spec.rear)
		thickness = spec.thickness
		(clear_front, clear_low), (clear_rear, clear_high) = spec.clearance

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			# The height within the sheet's own section, which the curl lifts and leans.
			past = np.maximum(spec.front + spec.curl - x, 0.0)
			rise = spec.lift * (past / spec.curl) ** spec.curve
			slope = spec.lift * spec.curve / spec.curl * (past / spec.curl) ** (spec.curve - 1)
			height = (z - rise - thickness / 2) / np.sqrt(1 + slope**2) + thickness / 2
			# The point of the middle of the sheet nearest by, along X, so that the front end is cut square to it.
			along = x - slope * (z - rise - thickness / 2) / (1 + slope**2)

			# The share of its full height at which a wall stands. It sinks into the curl before the corner turns.
			share = np.clip((x - spec.front - spec.corner) / spec.runout, 0.0, 1.0)
			share = share**2 * (3 - 2 * share)
			crown = thickness + rise + share * (spec.wall - rise)
			bend = spec.edge + (spec.bend - spec.edge) * share
			outer = fields.shared(whole(along, y), -height, bend)
			under = np.maximum(bend - thickness, spec.edge)
			hollow = fields.shared(inner(along, y) + thickness, thickness - height, under)
			walls = fields.shared(np.maximum(outer, -hollow), z - crown, spec.crown)
			# The walls field is solid below the hollow. The slot is the sole's alone, so its edges stay eased.
			across = np.abs(y - (clear_low + clear_high) / 2) - (clear_high - clear_low) / 2
			room = np.maximum(np.maximum(across, x - clear_rear), clear_front - x)
			walls = np.maximum(walls, -room)

			sole = fields.shared(slotted(along, y), np.abs(height - thickness / 2) - thickness / 2, spec.edge)
			return np.minimum(walls, np.maximum(sole, outer))

		return distance

	def _sole(self, spec: ShoeSpec) -> PlanarField:
		"""The outline of the sheet seen from above, with its slot."""
		plan = self._plan(spec, front=spec.front, rear=spec.rear, notch=spec.notch)
		if not spec.window:
			return plan
		fields = self.geometry.fields
		window = fields.outline(list(spec.window))

		def distance(u: np.ndarray, v: np.ndarray) -> np.ndarray:
			return fields.cut(plan(u, v), window(u, v), 0.0)

		return distance

	def _plan(self, spec: ShoeSpec, *, front: float, rear: float, notch: tuple[Corner, ...] = ()) -> PlanarField:
		low, high = spec.sides
		return self.geometry.fields.outline(
			[
				(front, low, spec.corner),
				(rear, low, spec.corner),
				(rear, high, spec.corner),
				(front, high, spec.corner),
				*notch,
			]
		)
