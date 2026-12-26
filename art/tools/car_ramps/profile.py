"""The line of the deck: a slope, a soft bend and a level part."""

from __future__ import annotations

from math import atan2, cos, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import RAMP


class DeckProfile:
	"""Where the flat parts and the bend of one ramp lie. Points are (X, 0, Z) of the ramp."""

	def __init__(self) -> None:
		#: Angle of the slope from level (radians).
		self.angle = atan2(RAMP.high - RAMP.low, RAMP.climb)
		#: How far the bend reaches along each part from where their lines meet.
		self.reach = RAMP.bend * tan(self.angle / 2)
		#: Length of the flat of the slope, from the low end to the bend.
		self.slope_length = (RAMP.high - RAMP.low) / sin(self.angle) - self.reach
		#: Length of the flat of the level part, from the bend to the top end.
		self.level_length = RAMP.length - RAMP.climb - self.reach

	def bend(self, share: float) -> tuple[Vector, Vector]:
		"""Position and outward normal of the deck at a share of the way through the bend."""
		angle = self.angle * (1 - share)
		normal = Vector((-sin(angle), 0.0, cos(angle)))
		center = Vector((RAMP.climb + self.reach, 0.0, RAMP.high - RAMP.bend))
		return center + normal * RAMP.bend, normal

	def slope(self, origin: Vector) -> Frame:
		"""The plane of the slope from a low end at origin, u up the slope, v across and w out."""
		along = Vector((cos(self.angle), 0.0, sin(self.angle)))
		out = Vector((-sin(self.angle), 0.0, cos(self.angle)))
		return Frame(origin + Vector((0.0, 0.0, RAMP.low)), along, Vector((0.0, 1.0, 0.0)), out)

	def level(self, origin: Vector) -> Frame:
		"""The plane of the level part, u toward the top end from where the bend ends."""
		start = Vector((RAMP.climb + self.reach, 0.0, RAMP.high))
		return Frame(origin + start, Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)))
