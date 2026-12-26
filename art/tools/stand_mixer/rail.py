"""The off-white rail with a dimple for each of the three tools."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import RAIL


class Rail:
	"""A long plate with fully round ends, as the tray of the socket set."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		left, right = RAIL.span_x
		near, far = RAIL.span_y
		middle = Vector(((left + right) / 2, RAIL.middle_y, 0.0))
		x, y, z = Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		paths = self.geometry.paths
		dimples = [
			Pocket(
				paths.circle((dimple - middle.x, 0.0), RAIL.dimple_radius, segments=RAIL.segments),
				depth=RAIL.dimple_depth,
				lip=RAIL.dimple_lip,
			)
			for dimple in RAIL.dimples
		]
		plate = self.geometry.slabs.build(
			Frame(middle, x, y, z),
			paths.box((0.0, 0.0), (right - left, far - near), (far - near) / 2),
			span=(0.0, RAIL.height),
			bevel=RAIL.edges,
			end_pockets=dimples,
		)
		self.geometry.add("rail", plate, Finish.OFF_WHITE_PLASTIC)
		for number, dimple in enumerate(RAIL.dimples):
			floor = self.geometry.lettering.dot(
				frame=Frame(Vector((dimple, RAIL.middle_y, RAIL.floor)), x, y, z),
				radius=RAIL.floor_radius,
				segments=RAIL.segments,
			)
			self.geometry.add(f"rail-dimple-{number}", floor, Finish.MATTE_BLACK)
