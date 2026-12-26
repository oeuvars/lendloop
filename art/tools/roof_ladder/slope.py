"""The frame of the ladder on its slope."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import ROOF


class Slope:
	"""Owns the three directions of the ladder, so that no part works out the slope by itself."""

	def __init__(self) -> None:
		pitch = radians(ROOF.pitch_deg)
		#: Unit vector up the ladder.
		self.along = Vector((-cos(pitch), 0.0, sin(pitch)))
		#: Unit vector across the ladder, from the near side to the far side.
		self.across = Vector((0.0, 1.0, 0.0))
		#: Unit vector out of the roof.
		self.out = Vector((sin(pitch), 0.0, cos(pitch)))

	def point(self, along: float, across: float, out: float) -> Vector:
		return self.along * along + self.across * across + self.out * out

	def direction(self, along: float, out: float) -> Vector:
		"""A direction in the plane of a side view."""
		return (self.along * along + self.out * out).normalized()

	def side_view(self, *, across: float = 0.0, facing: float) -> Frame:
		"""A frame for outlines seen from a side: u runs up the ladder, v out of the roof and w to that side."""
		return Frame(self.point(0.0, across, 0.0), self.along, self.out, self.across * facing)

	def plan(self, *, out: float = 0.0, facing: float = 1.0) -> Frame:
		"""A frame for outlines in the plane of the ladder: u runs up it, v across and w out of or into the roof."""
		return Frame(self.point(0.0, 0.0, out), self.along, self.across, self.out * facing)

	def section(self, *, across: float = 0.0) -> Frame:
		"""A frame for cuts square to the ladder: u runs out of the roof, v across and w up the ladder."""
		return Frame(self.point(0.0, across, 0.0), self.out, self.across, self.along)
