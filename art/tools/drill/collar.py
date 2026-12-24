"""Gearbox ring and torque collar."""

from __future__ import annotations

from math import radians

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import NOSE, SCALE


class Collar:
	"""The fixed ring with its index line, the printed scale and the knurl."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# Around the bore. Angle zero faces -Y and grows upward.
		self._bore = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))

	def build(self) -> None:
		self._gearbox()
		self._scale_band()
		self._knurl()
		self._print()

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self._bore, profile), finish)

	def _gearbox(self) -> None:
		start, end = NOSE.gearbox_span
		radius = NOSE.gearbox_radius
		self._turned(
			"gearbox-ring",
			[
				(start, 0.0, 0),
				(start, radius, 0.07),
				(-0.52, radius, 0.02),
				(-0.52, radius - 0.1, 0),
				(-0.44, radius - 0.1, 0),
				(-0.44, radius + 0.04, 0.02),
				(end, radius + 0.04, 0.06),
				(end, 0.0, 0),
			],
			Finish.SATIN_BLACK_METAL,
		)
		self._turned(
			"gearbox-boss",
			[(-0.06, 0.0, 0), (-0.06, 2.4, 0.03), (0.42, 2.4, 0.03), (0.42, 0.0, 0)],
			Finish.BLACK_POLYMER,
		)

	def _scale_band(self) -> None:
		start, end = NOSE.scale_span
		radius = NOSE.scale_radius
		self._turned(
			"scale-band",
			[
				(start, 0.0, 0),
				(start, radius, 0.05),
				(-2.39, radius, 0),
				(-2.39, radius - 0.035, 0),
				(-2.35, radius - 0.035, 0),
				(-2.35, radius, 0),
				(end, radius, 0.06),
				(end, 0.0, 0),
			],
			Finish.SATIN_BLACK_METAL,
		)

	def _knurl(self) -> None:
		self.geometry.add(
			"collar-knurl",
			self.geometry.lathes.knurl(
				self._bore,
				span=NOSE.knurl_span,
				radius=NOSE.knurl_radius,
				inner=2.3,
				teeth=NOSE.knurl_teeth,
				depth=NOSE.knurl_depth,
			),
			Finish.SATIN_BLACK_METAL,
		)

	def _angle(self, number: float) -> float:
		return radians(SCALE.index_deg + (number - SCALE.setting) * SCALE.spacing_deg)

	def _print(self) -> None:
		lettering = self.geometry.lettering
		radius = NOSE.scale_radius
		self.geometry.add(
			"index-line",
			lettering.wrapped_bar(
				frame=self._bore,
				radius=NOSE.gearbox_radius,
				axial=-0.85,
				angle=radians(SCALE.index_deg),
				around=0.1,
				along=0.48,
			),
			Finish.WHITE_PRINT,
		)
		for number in range(1, SCALE.steps + 1):
			self.geometry.add(
				f"numeral-{number}",
				lettering.wrapped(
					str(number),
					frame=self._bore,
					radius=radius,
					axial=SCALE.numeral_axial,
					angle=self._angle(number),
					cap_height=SCALE.numeral_height,
				),
				Finish.WHITE_PRINT,
			)
		# A long tick under every number and a short one between neighbours.
		for half_step in range(2, SCALE.steps * 2 + 1):
			long = half_step % 2 == 0
			self.geometry.add(
				f"tick-{half_step}",
				lettering.wrapped_bar(
					frame=self._bore,
					radius=radius,
					axial=-1.43 if long else -1.39,
					angle=self._angle(half_step / 2),
					around=0.04 if long else 0.028,
					along=0.19 if long else 0.1,
				),
				Finish.WHITE_PRINT,
			)
		# Drill mode mark in the gap between the highest number and one.
		gap_middle = SCALE.steps + (360.0 / SCALE.spacing_deg - SCALE.steps + 1) / 2
		self.geometry.add(
			"drill-mode-mark",
			lettering.wrapped_bar(
				frame=self._bore,
				radius=radius,
				axial=SCALE.numeral_axial,
				angle=self._angle(gap_middle),
				around=0.13,
				along=0.46,
			),
			Finish.RED_PRINT,
		)
