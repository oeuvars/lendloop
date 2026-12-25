"""Lip around the blade exit."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BLADE, CASE, MOUTH
from .section import BladeSection


class Mouth:
	"""A black block with a curved slot that follows the blade."""

	def __init__(self, geometry: Geometry, section: BladeSection) -> None:
		self.geometry = geometry
		self.section = section
		self._end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))

	def build(self) -> None:
		paths = self.geometry.paths
		slot = Pocket(
			paths.rounded(
				self.section.band(
					half_width=MOUTH.slot_half_width,
					low=-MOUTH.slot_clearance,
					high=BLADE.thickness + MOUTH.slot_clearance,
					corner=MOUTH.slot_corner,
				)
			),
			# The floor stops just outside the case, so the slot is black all the way in.
			depth=MOUTH.proud - MOUTH.floor_gap,
			lip=MOUTH.slot_lip,
		)
		self.geometry.add(
			"mouth",
			self.geometry.slabs.build(
				self._end,
				paths.box((0.0, MOUTH.z), MOUTH.size, MOUTH.corner),
				span=(MOUTH.face, -CASE.width / 2 + MOUTH.sunk),
				bevel=(MOUTH.edge, MOUTH.back_edge),
				start_pockets=[slot],
			),
			Finish.MATTE_BLACK,
		)
