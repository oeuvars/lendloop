"""The axle of the wheel and what sits on it, short of the knob."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import AXLE, BARROW_WHEEL, SIDES


class Axle:
	"""A rod through the wheel, and on each side a spacer and the plate that holds the rod.

	A spacer stops just short of the cap of the hub and of its plate, so a thin seam shows the rod.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		start, end = AXLE.plate_span
		self._turned("axle-rod", self._axis(SIDES["far"]), (-start, start), AXLE.radius, 0.0)
		for side, sign in SIDES.items():
			axis = self._axis(sign)
			self._turned(f"axle-spacer-{side}", axis, AXLE.spacer_span, AXLE.spacer_radius, AXLE.spacer_edge)
			self._plate(f"axle-plate-{side}", axis)
		self._turned(
			"axle-nut",
			self._axis(SIDES["far"]),
			(end - AXLE.nut_edge, end + AXLE.nut_height),
			AXLE.nut_radius,
			AXLE.nut_edge,
		)

	def _axis(self, sign: float) -> Frame:
		"""From the middle of the wheel out along the axle to one side."""
		out = Vector((0.0, sign, 0.0))
		up = Vector((0.0, 0.0, 1.0))
		return Frame(Vector(BARROW_WHEEL.middle), out, up, out.cross(up))

	def _turned(self, name: str, axis: Frame, span: tuple[float, float], radius: float, edge: float) -> None:
		start, end = span
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _plate(self, name: str, axis: Frame) -> None:
		side_view = Frame(axis.origin, Vector((1, 0, 0)), axis.v, axis.u)
		outline = self.geometry.paths.box((AXLE.plate_back, 0.0), AXLE.plate_size, AXLE.plate_corner)
		self.geometry.add(
			name,
			self.geometry.slabs.build(side_view, outline, span=AXLE.plate_span, bevel=AXLE.plate_edge),
			Finish.SATIN_STEEL,
		)
