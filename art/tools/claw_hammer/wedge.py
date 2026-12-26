"""The steel wedge across the sawn end of the handle."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import HANDLE, WEDGE


class Wedge:
	"""A thin slab sunk into the end, its face just proud of it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		turn = radians(WEDGE.turn_deg)
		# u runs across the wedge, v along it and w out of the sawn end.
		frame = Frame(
			Vector((HANDLE.start, 0.0, 0.0)),
			Vector((0.0, cos(turn), sin(turn))),
			Vector((0.0, -sin(turn), cos(turn))),
			Vector((-1.0, 0.0, 0.0)),
		)
		outline = self.geometry.paths.box((0.0, 0.0), (WEDGE.width, WEDGE.length), WEDGE.corner)
		surface = self.geometry.slabs.build(
			frame, outline, span=(-WEDGE.depth, WEDGE.proud), bevel=WEDGE.edge
		)
		self.geometry.add("wedge", surface, Finish.SATIN_STEEL)
