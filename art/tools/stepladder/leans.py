"""The two leaning lines of the A frame."""

from __future__ import annotations

from math import cos, hypot, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame, PathPoint

from .constants import FRONT_LEG, PLATE, REAR_LEG, LegDimensions


class Lean:
	"""A straight line in the side plane that climbs from the floor to the cap."""

	def __init__(self, name: str, leg: LegDimensions) -> None:
		self.name = name
		self.leg = leg
		tilt = radians(leg.tilt_deg)
		#: Unit vector up the line.
		self.along = Vector((0.0, sin(tilt), cos(tilt)))
		#: Unit vector square to the line, toward the rear.
		self.square = Vector((0.0, cos(tilt), -sin(tilt)))
		self._slope = tan(tilt)
		self._cosine = cos(tilt)

	def y(self, height: float) -> float:
		"""Position of the line along Y at that height."""
		return self.leg.top_y - (PLATE.bottom - height) * self._slope

	def distance(self, height: float) -> float:
		"""Length of the line from the floor to that height."""
		return height / self._cosine

	def level_cut(self, outline: list[PathPoint]) -> list[PathPoint]:
		"""The level outline cut from a prism along the line, of which outline is the square cut.

		The outline given runs square to the line and then across the ladder. The result
		lies in plan: across the ladder and then toward the rear.
		"""
		cut = []
		for point in outline:
			normal_x = point.nx * self._cosine
			size = hypot(normal_x, point.ny)
			cut.append(PathPoint(point.y, point.x / self._cosine, point.ny / size, normal_x / size))
		return cut


class Leans:
	"""Owns the climbing line and the rear line, so that no part works out a lean by itself."""

	def __init__(self) -> None:
		self.front = Lean("front", FRONT_LEG)
		self.rear = Lean("rear", REAR_LEG)

	@property
	def both(self) -> tuple[Lean, Lean]:
		"""The climbing line and then the rear line."""
		return self.front, self.rear

	def side_view(self, *, x: float = 0.0, outward: float = 1.0) -> Frame:
		"""A frame for outlines in the side plane: u runs to the rear, v up and w to one side."""
		return Frame(Vector((x, 0.0, 0.0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((outward, 0.0, 0.0)))

	def plan(self, *, x: float = 0.0, y: float = 0.0, z: float = 0.0, outward: float = 1.0) -> Frame:
		"""A frame on the axes of the ladder: u runs to one side, v to the rear and w up."""
		return Frame(Vector((x, y, z)), Vector((outward, 0.0, 0.0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
