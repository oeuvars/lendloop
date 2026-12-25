"""Satin aluminium torque collar with its scale, and the index line on the barrel."""

from __future__ import annotations

from math import radians

from geometry import Geometry
from materials.types import Finish

from .axis import Axis
from .constants import BARREL, COLLAR


class Collar:
	"""The ring that sets the torque."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._body()
		self._scale()
		self._index()

	def _body(self) -> None:
		front, rear = COLLAR.span
		radius = BARREL.radius
		band = self.geometry.paths.rounded(
			[
				(COLLAR.knurl_end, COLLAR.inner, 0),
				(COLLAR.knurl_end, radius, COLLAR.root_edge),
				(rear, radius, COLLAR.edge),
				(rear, COLLAR.inner, 0),
			],
			closed=False,
		)
		self.geometry.add("collar", self.geometry.lathes.build(self.axis.bore, band), Finish.SATIN_ALUMINIUM)
		self.geometry.add(
			"collar-knurl",
			self.geometry.lathes.knurl(
				self.axis.bore,
				span=(front, COLLAR.knurl_end),
				radius=radius,
				inner=COLLAR.inner,
				teeth=COLLAR.knurl_teeth,
				depth=COLLAR.knurl_depth,
			),
			Finish.SATIN_ALUMINIUM,
		)
		set_back = front + COLLAR.face_inset
		face = self.geometry.paths.rounded(
			[
				(set_back + COLLAR.face_return, COLLAR.face_bore, 0),
				(set_back, COLLAR.face_bore, COLLAR.face_edge),
				(set_back, COLLAR.inner, 0),
			],
			closed=False,
		)
		self.geometry.add("collar-face", self.geometry.lathes.build(self.axis.bore, face), Finish.SATIN_ALUMINIUM)

	def _scale(self) -> None:
		lettering = self.geometry.lettering
		spacing = 360.0 / COLLAR.steps
		long, short = COLLAR.tick_lengths
		for number in range(1, COLLAR.steps + 1):
			angle = COLLAR.index_deg + (number - COLLAR.setting) * spacing
			self.geometry.add(
				f"collar-number-{number}",
				lettering.wrapped(
					str(number),
					frame=self.axis.bore,
					radius=BARREL.radius,
					axial=COLLAR.number_x,
					angle=radians(angle),
					cap_height=COLLAR.number_height,
				),
				Finish.DARK_PRINT,
			)
			for name, turn, length in (("major", 0.0, long), ("minor", spacing / 2, short)):
				self.geometry.add(
					f"collar-tick-{name}-{number}",
					lettering.wrapped_bar(
						frame=self.axis.bore,
						radius=BARREL.radius,
						axial=COLLAR.tick_x - length / 2,
						angle=radians(angle + turn),
						around=COLLAR.tick_width,
						along=length,
					),
					Finish.DARK_PRINT,
				)

	def _index(self) -> None:
		width, length = COLLAR.index_line
		self.geometry.add(
			"collar-index",
			self.geometry.lettering.wrapped_bar(
				frame=self.axis.bore,
				radius=BARREL.radius,
				axial=COLLAR.index_x,
				angle=radians(COLLAR.index_deg),
				around=width,
				along=length,
			),
			Finish.DARK_PRINT,
		)
