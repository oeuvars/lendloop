"""The repair sleeve that lies beside the pegs."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import SLEEVE


class RepairSleeve:
	"""A short tube that slides over a broken pole, open at both ends, with a black ring at each."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		axis = Vector((0.0, 1.0, 0.0))
		up = Vector((0.0, 0.0, 1.0))
		frame = Frame(Vector((*SLEEVE.middle, SLEEVE.radius + SLEEVE.ring_proud)), axis, up, axis.cross(up))
		self._tube(frame)
		for name, end in (("near", -1.0), ("far", 1.0)):
			self._ring(f"sleeve-ring-{name}", frame, end * (SLEEVE.length / 2 - SLEEVE.ring_in - SLEEVE.ring / 2))

	def _tube(self, frame: Frame) -> None:
		half, floor = SLEEVE.length / 2, SLEEVE.length / 2 - SLEEVE.depth
		profile = self.geometry.paths.rounded(
			[
				(-floor, 0.0, 0),
				(-floor, SLEEVE.bore, 0),
				(-half, SLEEVE.bore, SLEEVE.edge),
				(-half, SLEEVE.radius, SLEEVE.edge),
				(half, SLEEVE.radius, SLEEVE.edge),
				(half, SLEEVE.bore, SLEEVE.edge),
				(floor, SLEEVE.bore, 0),
				(floor, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add("sleeve-tube", self.geometry.lathes.build(frame, profile), Finish.SATIN_ALUMINIUM)

	def _ring(self, name: str, frame: Frame, at: float) -> None:
		outer = SLEEVE.radius + SLEEVE.ring_proud
		inner = SLEEVE.radius - SLEEVE.ring_proud
		half = SLEEVE.ring / 2
		profile = self.geometry.paths.rounded(
			[
				(at - half, inner, 0),
				(at - half, outer, SLEEVE.edge),
				(at + half, outer, SLEEVE.edge),
				(at + half, inner, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
