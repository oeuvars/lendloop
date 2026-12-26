"""The frames that the parts of the jack are built in."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame


class Frames:
	"""Side views and axes. Points of a side view are (X, Z)."""

	def side(self, y: float) -> Frame:
		"""A side view at y, its u along the jack, v up and w across."""
		return Frame(Vector((0.0, y, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, 1.0, 0.0)))

	def across(self, at: tuple[float, float], *, sign: float = 1.0) -> Frame:
		"""An axis across the jack through a point of the side view, its u toward the side of the sign."""
		x, z = at
		out = Vector((0.0, sign, 0.0))
		up = Vector((0.0, 0.0, 1.0))
		return Frame(Vector((x, 0.0, z)), out, up, out.cross(up))

	def upright(self, at: tuple[float, float]) -> Frame:
		"""An upright axis through a point of the side view."""
		x, z = at
		return Frame(Vector((x, 0.0, z)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)))

	def along(self, start: tuple[float, float], toward: Vector) -> Frame:
		"""An axis in the middle plane from a point of the side view, its v up and square to it."""
		x, z = start
		heading = toward.normalized()
		up = Vector((0.0, 0.0, 1.0))
		up = (up - heading * up.dot(heading)).normalized()
		return Frame(Vector((x, 0.0, z)), heading, up, heading.cross(up))
