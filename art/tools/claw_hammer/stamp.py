"""The weight printed on the near cheek of the head."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BLOCK, SLEEVE, STAMP


class Stamp:
	"""Light print on the black paint, reading along the handle."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		x, z = STAMP.center
		# u reads rightward, v is up and w leaves the cheek.
		frame = Frame(
			Vector((x, -BLOCK.half_width - SLEEVE.proud, z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		self.geometry.add(
			"stamp",
			self.geometry.lettering.flat(STAMP.text, frame=frame, cap_height=STAMP.cap_height),
			Finish.LIGHT_PRINT,
		)
