"""The black handle across the lid."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import HANDLE, LID


class Handle:
	"""A low bridge whose two legs stand in the recess of the lid."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		floor = LID.top - LID.recess_depth
		low, high = floor - HANDLE.sink, floor + HANDLE.height
		end = HANDLE.length / 2
		inner = end - HANDLE.leg
		under = floor + HANDLE.gap
		outline = self.geometry.paths.rounded(
			[
				(-end, low, HANDLE.edge * 1.2),
				(-inner, low, HANDLE.edge * 1.2),
				(-inner + HANDLE.gap / 2, under, HANDLE.throat),
				(inner - HANDLE.gap / 2, under, HANDLE.throat),
				(inner, low, HANDLE.edge * 1.2),
				(end, low, HANDLE.edge * 1.2),
				(end - HANDLE.leg / 3, high, HANDLE.crest),
				(-end + HANDLE.leg / 3, high, HANDLE.crest),
			]
		)
		along, up = Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0))
		frame = Frame(Vector((0.0, 0.0, 0.0)), along, up, Vector((0.0, 1.0, 0.0)))
		half = HANDLE.width / 2
		surface = self.geometry.slabs.build(frame, outline, span=(-half, half), bevel=HANDLE.edge)
		self.geometry.add("handle", surface, Finish.MATTE_BLACK)
