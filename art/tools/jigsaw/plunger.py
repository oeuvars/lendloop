"""The collar under the chin, the plunger and the blade clamp."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import BODY, PLUNGER


class Plunger:
	"""Turned parts on the Z axis, so a profile point is (height, radius)."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._axis = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
		)

	def build(self) -> None:
		self._collar()
		self._rod()
		self._clamp()

	def _turned(self, corners: list[Corner]) -> Surface:
		return self.geometry.lathes.build(self._axis, self.geometry.paths.rounded(corners, closed=False))

	def _collar(self) -> None:
		low, high = BODY.chin_z - PLUNGER.collar_height, BODY.chin_z + PLUNGER.collar_root
		radius = PLUNGER.collar_radius
		collar = self._turned(
			[(low, 0.0, 0), (low, radius, PLUNGER.collar_edge), (high, radius, 0), (high, 0.0, 0)]
		)
		part = self.geometry.add("plunger-collar", collar, Finish.TURNED_BLACK)
		part.visible_glossy = False

	def _rod(self) -> None:
		low, high = PLUNGER.clamp_span[1] - PLUNGER.rod_root, BODY.chin_z
		radius = PLUNGER.rod_radius
		rod = self._turned([(low, 0.0, 0), (low, radius, 0), (high, radius, 0), (high, 0.0, 0)])
		part = self.geometry.add("plunger-rod", rod, Finish.SATIN_STEEL)
		part.visible_glossy = False

	def _clamp(self) -> None:
		"""Two chamfered rings on a core with a knurled band between them."""
		low, high = PLUNGER.clamp_span
		start, end = PLUNGER.knurl_span
		radius, core, edge = PLUNGER.clamp_radius, PLUNGER.core_radius, PLUNGER.edge
		lower, upper = start - PLUNGER.groove, end + PLUNGER.groove
		turned = self._turned(
			[
				(low, 0.0, 0),
				(low, radius - PLUNGER.chamfer, edge),
				(low + PLUNGER.chamfer, radius, edge),
				(lower, radius, edge),
				(lower, core, 0),
				(upper, core, 0),
				(upper, radius, edge),
				(high - PLUNGER.chamfer, radius, edge),
				(high, radius - PLUNGER.chamfer, edge),
				(high, 0.0, 0),
			]
		)
		ring = self.geometry.add("clamp", turned, Finish.TURNED_BLACK)
		knurl = self.geometry.add(
			"clamp-knurl",
			self.geometry.lathes.knurl(
				self._axis,
				span=(start, end),
				radius=radius,
				inner=core,
				teeth=PLUNGER.knurl_teeth,
				depth=PLUNGER.knurl_depth,
			),
			Finish.TURNED_BLACK,
		)
		ring.visible_glossy = knurl.visible_glossy = False
