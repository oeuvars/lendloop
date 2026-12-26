"""The roller behind the blade and the arm that holds it."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import BLADE, GUIDE, WAIST


class Guide:
	"""A steel roller on an axle across, between the two cheeks of a black arm from the waist."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._roller()
		self._arm()

	@property
	def _middle(self) -> float:
		"""Position of the axle along X, where the roller touches the back of the blade."""
		return BLADE.shank_width / 2 + GUIDE.radius

	def _roller(self) -> None:
		axis = Frame(
			Vector((self._middle, 0.0, GUIDE.height)),
			Vector((0.0, 1.0, 0.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
		)
		for name, radius, reach, edge in (
			("roller", GUIDE.radius, GUIDE.width / 2, GUIDE.edge),
			("roller-axle", GUIDE.axle_radius, GUIDE.axle_reach, GUIDE.axle_edge),
		):
			corners: list[Corner] = [(-reach, 0.0, 0), (-reach, radius, edge), (reach, radius, edge), (reach, 0.0, 0)]
			profile = self.geometry.paths.rounded(corners, closed=False)
			part = self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
			part.visible_glossy = False

	def _arm(self) -> None:
		# The side view, extruded across.
		side = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, 1.0, 0.0))
		)
		low, high = GUIDE.height - GUIDE.half_height, GUIDE.height + GUIDE.half_height
		nose = self._middle - GUIDE.half_height
		round_end = self.geometry.paths.rounded(
			[
				(nose, low, GUIDE.half_height),
				(GUIDE.rear, low, GUIDE.arm_edge),
				(GUIDE.rear, high, GUIDE.arm_edge),
				(nose, high, GUIDE.half_height),
			]
		)
		inner, outer = GUIDE.cheek
		for name, span in (("near", (-outer, -inner)), ("far", (inner, outer))):
			cheek = self.geometry.add(
				f"roller-arm-{name}",
				self.geometry.slabs.build(side, round_end, span=span, bevel=GUIDE.arm_edge),
				Finish.MATTE_BLACK,
			)
			cheek.visible_glossy = False
		# Joins the cheeks behind the roller, and runs on into the waist.
		length = WAIST.span[0] - GUIDE.bridge_front + GUIDE.arm_edge
		bridge = self.geometry.paths.box(
			(GUIDE.bridge_front + length / 2, GUIDE.height),
			(length, 2 * (GUIDE.half_height - GUIDE.arm_edge)),
			GUIDE.arm_edge * 2,
		)
		span = (-inner - GUIDE.arm_edge, inner + GUIDE.arm_edge)
		joint = self.geometry.add(
			"roller-arm-bridge",
			self.geometry.slabs.build(side, bridge, span=span, bevel=GUIDE.arm_edge),
			Finish.MATTE_BLACK,
		)
		# Like the waist, the arm lies over the shoe and would cloud it.
		joint.visible_glossy = False
