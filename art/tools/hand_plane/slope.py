"""The coordinates of the slope that the iron lies in."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.surface import Surface
from geometry.types import Frame

from .constants import SLOPE


class Slope:
	"""u runs up the iron, v along Y and n square to the iron, up and toward the toe."""

	def __init__(self) -> None:
		rise = radians(SLOPE.angle_deg)
		x, z = SLOPE.origin
		#: u is up the slope, v across it and w square on it.
		self.face = Frame(
			Vector((x, 0.0, z)),
			Vector((cos(rise), 0.0, sin(rise))),
			Vector((0.0, 1.0, 0.0)),
			Vector((-sin(rise), 0.0, cos(rise))),
		)
		#: u is up the slope, v square on it and w across it, for side views drawn out along Y.
		self.side = Frame(self.face.origin, self.face.u, self.face.w, self.face.v)

	def placed(self, surface: Surface, frame: Frame) -> Surface:
		"""A surface built in the coordinates of a frame, moved to where the frame stands."""
		surface.vertices = [frame.point(*vertex) for vertex in surface.vertices]
		surface.normals = [frame.direction(*normal) for normal in surface.normals]
		return surface
