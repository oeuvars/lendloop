"""Lock slider and the black plate it runs on."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Grip, Pocket
from materials.types import Finish

from .bend import Bend
from .constants import LOCK


class Lock:
	"""Both parts are drawn flat and then bent onto the shoulder."""

	def __init__(self, geometry: Geometry, bend: Bend) -> None:
		self.geometry = geometry
		self.bend = bend
		self._flat = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))

	@property
	def _slot_length(self) -> float:
		return LOCK.slider[0] + LOCK.travel + 2 * LOCK.slot_clearance

	def build(self) -> None:
		self._plate()
		self._slider()

	def _plate(self) -> None:
		paths = self.geometry.paths
		slot = paths.box(
			(0.0, 0.0),
			(self._slot_length, LOCK.slider[1] + 2 * LOCK.slot_clearance),
			LOCK.slider_corner + LOCK.slot_clearance,
		)
		plate = self.geometry.slabs.build(
			self._flat,
			paths.box((0.0, 0.0), LOCK.plate, LOCK.corner),
			span=(-LOCK.sunk, LOCK.proud),
			bevel=(LOCK.back_edge, LOCK.edge),
			end_pockets=[Pocket(slot, depth=LOCK.slot_depth, lip=LOCK.slot_lip)],
		)
		self.geometry.add("lock-plate", self.bend.shaped(plate), Finish.MATTE_BLACK)

	def _slider(self) -> None:
		"""Shown unlocked, at the upper end of its slot."""
		slider = self.geometry.sliders.build(
			self._flat,
			center=(LOCK.travel / 2, 0.0),
			size=LOCK.slider,
			span=(LOCK.proud - LOCK.slot_depth, LOCK.proud + LOCK.slider_height),
			corner=LOCK.slider_corner,
			edge=LOCK.slider_edge,
			grip=Grip(LOCK.grip_lines, LOCK.grip_pitch, LOCK.grip_line, LOCK.grip_depth),
		)
		self.geometry.add("lock-slider", self.bend.shaped(slider), Finish.ORANGE_PLASTIC)
