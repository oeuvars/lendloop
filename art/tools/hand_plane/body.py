"""The off-white casting on the sole, with the mouth cut through its bed."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.types import Bounds, Field, Frame
from materials.types import Finish

from .constants import CASTING, MOUTH, SOLE


class Body:
	"""Meshes cheeks, bed and bosses from one signed distance, so that the tray looks cast."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		casting = self.geometry.solids.mesh(self.field(), self._bounds, cell=CASTING.cell)
		self.geometry.add("body", casting, Finish.OFF_WHITE_PLASTIC)
		self._floor()

	@property
	def _bounds(self) -> Bounds:
		room = CASTING.clearance
		reach, half = (size / 2 + room for size in SOLE.size)
		top = max(z for _, z, _ in CASTING.cheek) + room
		return ((-reach, -half, CASTING.bottom - room), (reach, half, top))

	def field(self) -> Field:
		"""The signed distance of the casting.

		Cheeks and bed run past the plan, which is applied once round their union, so
		that no two faces lie on each other.
		"""
		fields = self.geometry.fields
		cheek = fields.outline(list(CASTING.cheek))
		half_x, half_y = (size / 2 - CASTING.inside_sole for size in SOLE.size)
		corner = SOLE.corner - CASTING.inside_sole
		plan = fields.outline(self._rectangle((-half_x, half_x), half_y, corner))
		mouth = fields.outline(self._rectangle(MOUTH.span, MOUTH.width / 2, MOUTH.corner))
		# Plate and bosses reach down past the underside, which is cut level afterwards.
		low = CASTING.bottom - CASTING.fillet

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			cheeks = fields.shared(cheek(x, z), CASTING.cheek_inside - np.abs(y), CASTING.edge)
			inside = fields.joined(cheeks, z - CASTING.bed, CASTING.fillet)
			body = fields.shared(inside, plan(x, y), CASTING.edge)
			for middle, reach, deep in CASTING.bosses:
				oval = (np.hypot((x - middle) / reach, y / deep) - 1.0) * min(reach, deep)
				boss = fields.shared(oval, np.maximum(z - CASTING.boss_top, low - z), CASTING.boss_edge)
				body = fields.joined(body, boss, CASTING.boss_fillet)
			body = fields.cut(body, mouth(x, y), MOUTH.edge)
			return fields.shared(body, CASTING.bottom - z, CASTING.bottom_edge)

		return distance

	def _rectangle(self, span: tuple[float, float], half_width: float, radius: float) -> list:
		"""Corners of a rectangle in plan."""
		front, rear = span
		return [
			(front, -half_width, radius),
			(rear, -half_width, radius),
			(rear, half_width, radius),
			(front, half_width, radius),
		]

	def _floor(self) -> None:
		"""The dark that shows through the mouth."""
		front, rear = MOUTH.span
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		outline = self.geometry.paths.box(((front + rear) / 2, 0.0), (rear - front, MOUTH.width), MOUTH.corner)
		floor = self.geometry.slabs.build(
			frame, outline, span=(MOUTH.floor - MOUTH.floor_thickness, MOUTH.floor), bevel=MOUTH.floor_bevel
		)
		self.geometry.add("mouth", floor, Finish.MATTE_BLACK)
