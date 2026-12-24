"""Line the ratchet is built along."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame

from .constants import RATCHET


class RatchetAxis:
	"""Runs from the end cap to the middle of the head."""

	def __init__(self) -> None:
		self.end = Vector(RATCHET.end)
		span = Vector(RATCHET.head) - self.end
		self.length = span.length
		self.along = span.normalized()
		#: Toward the hero camera.
		self.front = Vector((0.0, -1.0, 0.0))
		#: In the plane of the ratchet, square to its length, pointing up.
		self.across = self.front.cross(self.along)

	def turning(self) -> Frame:
		"""A lathe frame whose x is the distance from the end cap."""
		return Frame(self.end, self.along, self.front, self.across)

	def sweeping(self) -> Frame:
		"""A loft frame: u is the thickness, v the width and w the distance from the end cap."""
		return Frame(self.end, self.front, self.across, self.along)
