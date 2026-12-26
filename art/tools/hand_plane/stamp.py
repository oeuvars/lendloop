"""The print on the near cheek."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import CASTING, SOLE, STAMP


class Stamp:
	"""The width of the iron, flat on the near flank of the casting."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		x, z = STAMP.center
		face = SOLE.size[1] / 2 - CASTING.inside_sole
		frame = Frame(
			Vector((x, -face, z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		surface = self.geometry.lettering.flat(STAMP.text, frame=frame, cap_height=STAMP.cap_height)
		self.geometry.add("stamp", surface, Finish.DARK_PRINT)
