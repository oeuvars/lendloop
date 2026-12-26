"""The frame and the legs."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import FRAME, LEG, SIDES
from .runs import FrameRuns


class Tubes:
	"""Bends a frame tube and a leg for each side and joins the legs."""

	def __init__(self, geometry: Geometry, runs: FrameRuns) -> None:
		self.geometry = geometry
		self._runs = runs

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._frame_tube(f"frame-tube-{side}", sign)
			self._leg(f"leg-{side}", sign)
			self._sleeve(f"leg-sleeve-{side}", sign)
		self._cross()

	def _frame_tube(self, name: str, sign: float) -> None:
		"""From the grip to the axle, pressed narrow where it enters the plate."""
		line = self.geometry.bends.line(self._runs.corners(sign), spacing=FRAME.spacing)
		length = line[-1].reach
		starts, ends = FRAME.crimp

		def radius(reach: float) -> float:
			share = self.geometry.fields.eased(reach, start=length - starts, end=length - ends)
			return FRAME.radius - (FRAME.radius - FRAME.crimp_radius) * float(share)

		self.geometry.add(name, self.geometry.sweeps.round(line, radius), Finish.SATIN_STEEL)

	def _floor_corner(self, x: float, sign: float) -> Vector:
		"""A corner of the run on the floor, high enough for the sleeve to stand on it."""
		return Vector((x, sign * LEG.floor_flank, LEG.sleeve_radius))

	def _leg(self, name: str, sign: float) -> None:
		line = self.geometry.bends.line(
			[
				(self._runs.at(LEG.front_x, sign), 0.0),
				(self._floor_corner(LEG.floor_front, sign), LEG.bend),
				(self._floor_corner(LEG.floor_back, sign), LEG.bend),
				(self._runs.at(LEG.back_x, sign), 0.0),
			],
			spacing=FRAME.spacing,
		)
		self.geometry.add(name, self.geometry.sweeps.round(line, LEG.radius), Finish.SATIN_STEEL)

	def _sleeve(self, name: str, sign: float) -> None:
		start, end = LEG.sleeve_span
		axis = Frame(self._floor_corner(0.0, sign), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		profile = self.geometry.paths.rounded(
			[
				(start, 0.0, 0),
				(start, LEG.sleeve_radius, LEG.sleeve_edge),
				(end, LEG.sleeve_radius, LEG.sleeve_edge),
				(end, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.MATTE_BLACK)

	def _cross(self) -> None:
		"""A straight tube from one rear strut to the other."""
		ends = [
			self._floor_corner(LEG.floor_back, sign).lerp(self._runs.at(LEG.back_x, sign), LEG.cross_share)
			for sign in SIDES.values()
		]
		line = self.geometry.bends.line([(end, 0.0) for end in ends], spacing=FRAME.spacing)
		self.geometry.add("leg-cross", self.geometry.sweeps.round(line, LEG.cross_radius), Finish.SATIN_STEEL)
