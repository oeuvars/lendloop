"""The black front knob on its neck."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import KNOB


class FrontKnob:
	"""Neck and head are one turned part, which starts inside the boss of the moulding."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		heading = Vector(KNOB.heading).normalized()
		side = Vector((0.0, 1.0, 0.0))
		frame = Frame(Vector(KNOB.neck_start), heading, side, heading.cross(side))
		surface = self.geometry.lathes.build(
			frame, self.geometry.paths.rounded(list(KNOB.profile), closed=False)
		)
		self.geometry.add("knob", surface, Finish.TURNED_BLACK)
