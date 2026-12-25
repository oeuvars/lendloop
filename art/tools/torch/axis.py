"""The frames the parts of the torch are built on."""

from __future__ import annotations

from math import cos, hypot, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.types import Frame, PathPoint, Wrapping

from .constants import PLATE, TUBE


class Axis:
	"""The torch axis along X, and the flat of the control plate beside it."""

	def __init__(self) -> None:
		#: For turned and wrapped parts. Angle zero faces -Y and grows upward.
		self.frame = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))
		#: Direction of angle zero of the control plate around the axis (radians).
		self.plate_angle = radians(PLATE.angle_deg)
		#: Lays flat shapes round the tube. Its u is arc from the middle of the control plate.
		self.wrapping = Wrapping(self.frame, radius=TUBE.radius, angle=self.plate_angle)

	def leaned(self, outline: list[PathPoint]) -> list[PathPoint]:
		"""An outline as (axial, arc across), bent so that edges across the tube read straight in the hero.

		A true ring round the tube shows as a curve from the hero camera. Leaning each
		point back by a share of the drop of the tube takes that curve out.
		"""
		result = []
		for point in outline:
			turn = point.y / TUBE.radius
			slope = PLATE.lean * sin(turn)
			normal = (point.nx, point.ny - point.nx * slope)
			size = hypot(*normal)
			axial = point.x + PLATE.lean * TUBE.radius * (1 - cos(turn))
			result.append(PathPoint(axial, point.y, normal[0] / size, normal[1] / size))
		return result

	def plate(self) -> Frame:
		"""Plate axes: u along the torch, v up the plate, w out of it, from a point on the axis."""
		base = self.frame
		outward = base.v * cos(self.plate_angle) + base.w * sin(self.plate_angle)
		upward = base.w * cos(self.plate_angle) - base.v * sin(self.plate_angle)
		return Frame(base.origin, base.u, upward, outward)
