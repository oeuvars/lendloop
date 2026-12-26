"""The line of the spout, along which the spout and the rose are built."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import SPOUT


class Axis:
	"""A straight line from inside the body to the end of the spout. Distances are counted from its start."""

	def __init__(self) -> None:
		start, end = Vector(SPOUT.start), Vector(SPOUT.end)
		self.length = (end - start).length
		self.heading = (end - start).normalized()
		#: Square to the spout in the plane of the can, up and toward the back.
		self.up = Vector((-self.heading.z, 0.0, self.heading.x))
		if self.up.z < 0:
			self.up = -self.up
		self.side = Vector((0.0, 1.0, 0.0))

	def at(self, reach: float) -> Vector:
		return Vector(SPOUT.start) + self.heading * reach

	def radius(self, reach: float) -> float:
		"""Radius of the spout, a straight taper."""
		share = (reach - SPOUT.root) / (self.length - SPOUT.root)
		return SPOUT.thick + (SPOUT.thin - SPOUT.thick) * share

	def frame(self, reach: float) -> Frame:
		"""A frame for a turned part, u along the spout."""
		return Frame(self.at(reach), self.heading, self.up, self.side)
