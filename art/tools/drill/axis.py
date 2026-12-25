"""The frames the parts of the drill are built on."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame


class Axis:
	"""The bore along X and the two flanks beside it."""

	def __init__(self) -> None:
		#: For turned and wrapped parts. Angle zero faces -Y and grows upward.
		self.bore = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))
		#: The bore seen from +Y, so that print on that flank reads from left to right.
		self.turned_bore = Frame(Vector((0, 0, 0)), Vector((-1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		#: For outlines drawn from above: u along the bore, v toward +Y, w up.
		self.plan = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))

	def flank(self, side: float, depth: float = 0.0) -> Frame:
		"""A flank as a viewer sees it: u rightward, v up, w out. side is 1 for -Y and -1 for +Y.

		The origin stands depth out from the bore, and local u is side times x.
		"""
		out = Vector((0, -side, 0))
		return Frame(out * depth, Vector((side, 0, 0)), Vector((0, 0, 1)), out)
