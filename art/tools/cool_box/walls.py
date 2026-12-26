"""Where the leaning walls of the body are at a height."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import BODY


class Walls:
	"""The front wall leans out toward the top, so what sits on it takes its frame from here."""

	def front(self, x: float, z: float) -> Frame:
		"""A frame on the front wall, u along X, v up the wall and w out of it."""
		slope = BODY.draft / (BODY.rim - BODY.foot)
		reach = BODY.top[1] / 2 - BODY.draft + slope * (z - BODY.foot)
		up = Vector((0.0, -slope, 1.0)).normalized()
		out = Vector((0.0, -1.0, -slope)).normalized()
		return Frame(Vector((x, -reach, z)), Vector((1.0, 0.0, 0.0)), up, out)
