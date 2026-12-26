"""The leaning front wall, on which the grille, the prints and the knob lie."""

from __future__ import annotations

from math import cos, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import BODY


class Front:
	"""Gives frames on the front wall. Their u reads rightward, v runs up the wall and w leaves it."""

	def inset(self, z: float) -> float:
		"""How far the walls have leaned in at a height."""
		return (z - BODY.bottom) * tan(radians(BODY.lean_deg))

	def frame(self, x: float, z: float) -> Frame:
		lean = radians(BODY.lean_deg)
		return Frame(
			Vector((x, self.inset(z) - BODY.half_depth, z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, sin(lean), cos(lean))),
			Vector((0.0, -cos(lean), sin(lean))),
		)
