"""The polished parabola behind the lamp."""

from __future__ import annotations

from math import hypot

from geometry import Geometry
from geometry.types import PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import HEAD, REFLECTOR


class Reflector:
	"""A smooth parabolic dish with a flange that fills the bore and a hole for the lamp."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		focal = REFLECTOR.focal_length
		parabola = []
		for step in range(REFLECTOR.steps + 1):
			radius = REFLECTOR.hole_radius + (REFLECTOR.rim_radius - REFLECTOR.hole_radius) * step / REFLECTOR.steps
			# The normal points out of the hollow side, toward the front and the axis.
			lean = radius / (2 * focal)
			size = hypot(1.0, lean)
			parabola.append(PathPoint(REFLECTOR.vertex_x - radius**2 / (4 * focal), radius, -1 / size, -lean / size))
		flange = [
			PathPoint(REFLECTOR.rim_x, REFLECTOR.rim_radius, -1.0, 0.0),
			PathPoint(REFLECTOR.rim_x, HEAD.bore_radius, -1.0, 0.0),
		]
		surface = self.geometry.lathes.build(self.axis.frame, parabola)
		surface.merge(self.geometry.lathes.build(self.axis.frame, flange))
		self.geometry.add("reflector", surface, Finish.REFLECTOR)
