"""Sliding lock button and its escutcheon."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.decals import Decals
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import CASE, LOCK


class Lock:
	"""A ribbed button standing on a stem in a slot, with a pointer and marks beside it."""

	def __init__(self, geometry: Geometry, decals: Decals) -> None:
		self.geometry = geometry
		self.decals = decals
		self._side = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))

	def recess(self) -> Pocket:
		"""Cut the front plate needs for the escutcheon."""
		x, z, width, height, radius = LOCK.recess
		return Pocket(
			self.geometry.paths.box((x, z), (width, height), radius), depth=LOCK.recess_depth, lip=0.03
		)

	def build(self) -> None:
		self._escutcheon()
		self._button()
		self._marks()

	def _escutcheon(self) -> None:
		paths = self.geometry.paths
		x, z, width, height, radius = LOCK.recess
		slot_x, slot_z, slot_width, slot_height, slot_radius = LOCK.slot
		slot = Pocket(
			paths.box((slot_x, slot_z), (slot_width, slot_height), slot_radius), depth=LOCK.slot_depth, lip=0.025
		)
		self.geometry.add(
			"lock-escutcheon",
			self.geometry.slabs.build(
				self._side,
				paths.box((x, z), (width - 2 * LOCK.seam, height - 2 * LOCK.seam), radius - LOCK.seam),
				span=(-CASE.plate_face - LOCK.proud, -CASE.plate_face + LOCK.recess_depth - 0.005),
				bevel=(0.03, 0.01),
				start_pockets=[slot],
			),
			Finish.BLACK_POLYMER,
		)

	def _button(self) -> None:
		paths = self.geometry.paths
		x, z = LOCK.button
		width, height, radius = LOCK.stem
		floor = -CASE.plate_face - LOCK.proud + LOCK.slot_depth
		under = -CASE.plate_face - LOCK.proud - 0.035
		self.geometry.add(
			"lock-stem",
			self.geometry.slabs.build(
				self._side, paths.box((x, z), (width, height), radius), span=(under - 0.02, floor - 0.01), bevel=0.01
			),
			Finish.SATIN_BLACK_METAL,
		)
		width, height, radius = LOCK.cap
		self.geometry.add(
			"lock-cap",
			self.geometry.slabs.build(
				self._side,
				paths.box((x, z), (width, height), radius),
				span=(-LOCK.cap_face, under),
				bevel=(0.1, 0.02),
			),
			Finish.SATIN_BLACK_METAL,
		)
		# Ridges run across the slide direction.
		grip = Frame(Vector((x, -LOCK.cap_face, z)), Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, -1, 0)))
		self.geometry.add(
			"lock-ribs",
			self.geometry.hardware.ribs(grip, count=5, pitch=0.13, width=0.065, length=0.34, height=0.045),
			Finish.SATIN_BLACK_METAL,
		)

	def _marks(self) -> None:
		x = LOCK.mark_x
		_, z = LOCK.button
		face = Frame(
			Vector((0, -CASE.plate_face - LOCK.proud, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0))
		)
		self.geometry.add(
			"lock-pointer",
			self.decals.polygon([(x - 0.11, z), (x + 0.08, z - 0.11), (x + 0.08, z + 0.11)], frame=face),
			Finish.WHITE_PRINT,
		)
		for index, height in enumerate((5.72, 5.52, 5.32)):
			at = Frame(Vector((x, face.origin.y, height)), face.u, face.v, face.w)
			self.geometry.add(
				f"lock-mark-{index}",
				self.geometry.lettering.bar(frame=at, width=0.18 if index == 2 else 0.11, height=0.035),
				Finish.WHITE_PRINT,
			)
