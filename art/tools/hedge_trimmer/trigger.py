"""The small black trigger inside the rear loop."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import TRIGGER


class Trigger:
	"""A plain finger paddle, since the shared one is orange and here the safety bar is."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, -1.0, 0.0))
		)
		surface = self.geometry.slabs.build(
			frame,
			self.geometry.paths.rounded(list(TRIGGER.outline)),
			span=(-TRIGGER.half, TRIGGER.half),
			bevel=TRIGGER.edge,
		)
		self.geometry.add("trigger", surface, Finish.TURNED_BLACK)
