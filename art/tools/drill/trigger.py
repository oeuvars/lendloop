"""The orange trigger on the front of the handle."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .axis import Axis
from .constants import HANDLE, TRIGGER


class Trigger:
	"""A rounded paddle with a dished face, narrower at its lower end.

	It is built from level sections stacked up its height. Each section is the
	face, curved for the finger, and two rounded corners back into the handle.
	"""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		surface = Surface(crease_deg=TRIGGER.crease_deg)
		rings = [[surface.vertex(point) for point in self._section(height, inset)] for height, inset in self._levels()]
		for lower, upper in zip(rings, rings[1:]):
			surface.bridge(lower, upper)
		surface.face(rings[0])
		surface.face(rings[-1])
		self.geometry.add("trigger", surface, Finish.ORANGE_PLASTIC)

	def _levels(self) -> list[tuple[float, float]]:
		"""Each section as (height, inset), rounding over at both ends."""
		bottom, top = TRIGGER.span
		radius = TRIGGER.end_radius
		turn = [pi / 2 * step / TRIGGER.end_steps for step in range(TRIGGER.end_steps + 1)]
		lower = [(bottom + radius * (1 - cos(angle)), radius * (1 - sin(angle))) for angle in turn]
		upper = [(top - radius * (1 - cos(angle)), radius * (1 - sin(angle))) for angle in reversed(turn)]
		start, end = bottom + radius, top - radius
		middle = [
			(start + (end - start) * step / TRIGGER.height_steps, 0.0) for step in range(1, TRIGGER.height_steps)
		]
		return lower + middle + upper

	def _section(self, height: float, inset: float) -> list[Vector]:
		"""The outline at one height, from the back on the near side round to the back on the far side."""
		bottom, top = TRIGGER.span
		share = (height - bottom) / (top - bottom)
		lower, upper = TRIGGER.width
		half = (lower + (upper - lower) * share) / 2 - inset
		radius = max(TRIGGER.edge - inset, TRIGGER.back_edge)
		flat = half - radius
		back = HANDLE.core_front + TRIGGER.seat

		def face(across: float) -> float:
			"""Position of the face along the bore, deepest in its middle."""
			dish = TRIGGER.hollow + TRIGGER.cup * (1 - (across / half) ** 2)
			return TRIGGER.front + inset + dish * sin(pi * share)

		def corner(side: float) -> list[tuple[float, float]]:
			"""A quarter turn from the face round to one flank."""
			center = face(flat * side) + radius
			angles = [pi / 2 * step / TRIGGER.corner_steps for step in range(1, TRIGGER.corner_steps + 1)]
			return [(center - radius * cos(angle), side * (flat + radius * sin(angle))) for angle in angles]

		across = [-flat + 2 * flat * step / TRIGGER.face_steps for step in range(TRIGGER.face_steps + 1)]
		outline = [(back, -half), *reversed(corner(-1.0))]
		outline += [(face(value), value) for value in across]
		outline += [*corner(1.0), (back, half)]
		return [self.axis.plan.point(x, y, height) for x, y in outline]
