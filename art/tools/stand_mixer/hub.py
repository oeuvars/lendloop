"""The drive that hangs under the head over the bowl."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import BOWL, HUB


class Hub:
	"""A black ring with a dished face and the steel end of the shaft in it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		# The axis runs down out of the head.
		axis = Frame(
			Vector((BOWL.x, 0.0, HUB.seat)), Vector((0.0, 0.0, -1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
		)
		dish = HUB.drop - HUB.dish_depth
		self._turned(
			"hub-ring",
			axis,
			[
				(-HUB.root, HUB.radius, 0.0),
				(HUB.drop, HUB.radius, HUB.edge),
				(HUB.drop, HUB.dish_radius, HUB.chamfer / 2),
				(dish, HUB.dish_radius - HUB.dish_depth, HUB.chamfer / 2),
				(dish, 0.0, 0.0),
			],
			Finish.TURNED_BLACK,
		)
		self._turned(
			"hub-shaft",
			axis,
			[(0.0, HUB.shaft_radius, 0.0), (HUB.shaft_drop, HUB.shaft_radius, HUB.chamfer), (HUB.shaft_drop, 0.0, 0.0)],
			Finish.SATIN_STEEL,
		)

	def _turned(self, name: str, axis: Frame, corners: list[Corner], finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		part = self.geometry.add(name, self.geometry.lathes.build(axis, profile), finish)
		# Mirrored in the steel of the bowl under it, it would read as dirt.
		part.visible_glossy = False
