"""The length of the blade, in light print on the black shield."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import GUARD, RATING


class Rating:
	"""Lays the print on the front face of the shield, on the band over the nose."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		frame = Frame(
			Vector((GUARD.span[0], 0.0, RATING.height)),
			Vector((0.0, -1.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((-1.0, 0.0, 0.0)),
		)
		letters = self.geometry.lettering.flat(RATING.text, frame=frame, cap_height=RATING.cap_height)
		self.geometry.add("rating", letters, Finish.LIGHT_PRINT)
