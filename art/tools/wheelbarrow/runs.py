"""The line of the frame tubes."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import FRAME


class FrameRuns:
	"""The corners of the tube of either side, and where its straight runs are at a given X."""

	def corners(self, sign: float) -> list[tuple[Vector, float]]:
		"""From the grip to the axle, each corner with the radius of its bend."""
		bent = (FRAME.knee, FRAME.shoulder, FRAME.fork)
		corners = [(FRAME.grip_end, 0.0), *((point, FRAME.bend) for point in bent), (FRAME.end, 0.0)]
		return [(Vector((x, sign * y, z)), radius) for (x, y, z), radius in corners]

	def at(self, x: float, sign: float) -> Vector:
		"""The middle of the tube at a position along X that is clear of the bends."""
		points = [point for point, _ in self.corners(sign)]
		for high, low in zip(points, points[1:]):
			if low.x <= x <= high.x:
				return low.lerp(high, (x - low.x) / (high.x - low.x))
		raise ValueError(f"The frame does not reach x = {x}")
