"""Six steel pegs laid in a row in front of the tent."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from materials.types import Finish

from .constants import PEGS


class Pegs:
	"""Each has its point toward the tent and its other end bent to a hook, all the same way."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for index in range(PEGS.count):
			self._peg(f"peg-{index}", PEGS.first + index * PEGS.pitch)

	def _peg(self, name: str, x: float) -> None:
		tip = PEGS.near + PEGS.length
		corners = [
			(Vector((x, tip, PEGS.radius)), 0.0),
			(Vector((x, PEGS.near, PEGS.radius)), PEGS.bend),
			(Vector((x + PEGS.hook, PEGS.near, PEGS.radius)), PEGS.bend),
			(Vector((x + PEGS.hook, PEGS.near + PEGS.barb, PEGS.radius)), 0.0),
		]
		line = self.geometry.bends.line(corners, spacing=PEGS.spacing)

		def radius(reach: float) -> float:
			share = min(max(reach / PEGS.point, 0.0), 1.0)
			return PEGS.radius * (PEGS.blunt + (1.0 - PEGS.blunt) * share)

		self.geometry.add(name, self.geometry.sweeps.round(line, radius), Finish.SATIN_STEEL)
