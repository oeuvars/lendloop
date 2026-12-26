"""The upright axis of the pan and the places round it."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector


class Axis:
	"""Turns an angle, a distance from the axis and a height into a place, for every part round the pan."""

	#: The way up.
	up = Vector((0.0, 0.0, 1.0))

	def radial(self, angle: float) -> Vector:
		"""The level direction away from the axis at that angle."""
		return Vector((cos(radians(angle)), sin(radians(angle)), 0.0))

	def around(self, angle: float) -> Vector:
		"""The level direction round the axis at that angle, toward larger angles."""
		return Vector((-sin(radians(angle)), cos(radians(angle)), 0.0))

	def point(self, angle: float, radius: float, height: float) -> Vector:
		return self.radial(angle) * radius + self.up * height
