"""The rip fence: bar with its scale, clamp with its knob and the plate at the far end."""

from __future__ import annotations

from math import ceil, floor

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import FENCE, MOULDING, SCALE


class Fence:
	"""The bar runs across the shoe toward the far side, so that it never covers a tooth."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# u along X, v along Y and w up.
		self._plan = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)

	def build(self) -> None:
		self._bar()
		self._scale()
		self._clamp()
		self._plate()

	def _bar(self) -> None:
		(left, right), (near, far) = FENCE.bar_x, FENCE.bar_y
		at_near, at_far = FENCE.bar_corners
		outline = self.geometry.paths.box(
			((left + right) / 2, (near + far) / 2), (right - left, far - near), (at_near, at_near, at_far, at_far)
		)
		self._slab("fence-bar", outline, FENCE.bar_z, FENCE.bar_edge, Finish.SATIN_STEEL)

	def _scale(self) -> None:
		"""A tick every half centimetre of the real saw and a number every two, where the clamp leaves them."""
		near, far = FENCE.bar_y
		left, _ = FENCE.bar_x
		top = FENCE.bar_z[1]
		half, whole, numbered = FENCE.tick_lengths
		step = FENCE.tick_step / SCALE
		ticks, numbers = Surface(), Surface()
		for index in range(1, floor((FENCE.zero - near - FENCE.bar_corners[0]) / step) + 1):
			across = FENCE.zero - index * step
			if FENCE.clamp_y[0] - FENCE.number_height < across < FENCE.clamp_y[1] + FENCE.number_height:
				continue
			real = index * FENCE.tick_step
			counted = real % FENCE.number_step == 0
			length = numbered if counted else whole if real % 1.0 == 0 else half
			at = Vector((left + FENCE.tick_inset + length / 2, across, top))
			frame = Frame(at, self._plan.u, self._plan.v, self._plan.w)
			ticks.merge(self.geometry.lettering.bar(frame=frame, width=length, height=FENCE.tick_width))
			if counted:
				frame = Frame(Vector((FENCE.number_x, across, top)), self._plan.u, self._plan.v, self._plan.w)
				numbers.merge(
					self.geometry.lettering.flat(str(ceil(real)), frame=frame, cap_height=FENCE.number_height)
				)
		self.geometry.add("fence-ticks", ticks, Finish.DARK_PRINT)
		self.geometry.add("fence-numbers", numbers, Finish.DARK_PRINT)

	def _clamp(self) -> None:
		(left, right), (near, far) = FENCE.clamp_x, FENCE.clamp_y
		corner, edge = FENCE.clamp_round
		center = ((left + right) / 2, (near + far) / 2)
		outline = self.geometry.paths.box(center, (right - left, far - near), corner)
		self._slab("fence-clamp", outline, FENCE.clamp_z, edge, Finish.MATTE_BLACK)
		axis = Frame(
			Vector((*center, FENCE.clamp_z[1])),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 1.0, 0.0)),
		)
		knob = self.geometry.lathes.build(axis, self.geometry.paths.rounded(list(FENCE.knob), closed=False))
		self.geometry.add("fence-knob", knob, Finish.TURNED_BLACK)

	def _plate(self) -> None:
		fields = self.geometry.fields
		plan = fields.outline(list(FENCE.plate_plan))
		side = fields.outline(list(FENCE.plate_side))

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(plan(x, y), side(x, z), FENCE.plate_edge)

		room = MOULDING.clearance
		xs, ys = [x for x, _, _ in FENCE.plate_plan], [y for _, y, _ in FENCE.plate_plan]
		zs = [z for _, z, _ in FENCE.plate_side]
		bounds = ((min(xs) - room, min(ys) - room, min(zs) - room), (max(xs) + room, max(ys) + room, max(zs) + room))
		surface = self.geometry.solids.mesh(distance, bounds, cell=FENCE.plate_cell)
		self.geometry.add("fence-plate", surface, Finish.SATIN_STEEL)

	def _slab(
		self, name: str, outline: list[PathPoint], span: tuple[float, float], edge: float, finish: Finish
	) -> None:
		surface = self.geometry.slabs.build(self._plan, outline, span=span, bevel=edge)
		self.geometry.add(name, surface, finish).visible_glossy = False
