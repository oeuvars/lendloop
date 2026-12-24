"""Keyless chuck and twist bit."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import NOSE


class Chuck:
	"""Fluted sleeve, trim ring, nose, three jaws and the bit."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._bore = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))

	def build(self) -> None:
		self._spindle()
		self._sleeve()
		self._nose()
		self._jaws()
		self._bit()

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self._bore, profile), finish)

	def _spindle(self) -> None:
		# Seen only through the shadow gaps.
		self._turned(
			"spindle",
			[(-7.0, 0.0, 0), (-7.0, 1.6, 0.05), (0.2, 1.6, 0.05), (0.2, 0.0, 0)],
			Finish.SATIN_BLACK_METAL,
		)
		self._turned(
			"chuck-neck",
			[(-3.90, 0.0, 0), (-3.90, 2.0, 0.04), (-3.68, 2.0, 0.04), (-3.68, 0.0, 0)],
			Finish.SATIN_BLACK_METAL,
		)

	def _sleeve(self) -> None:
		start, end = NOSE.sleeve_span
		radius = NOSE.sleeve_radius
		profile = self.geometry.paths.rounded(
			[(start, 0.0, 0), (start, radius, 0.16), (end, radius, 0.08), (end, 0.0, 0)], closed=False
		)
		columns = 32
		low, high = NOSE.flute_span

		def ease(value: float) -> float:
			value = min(1.0, max(0.0, value))
			return value * value * (3 - 2 * value)

		def fluted(x: float, r: float, turn: int) -> float:
			if r < radius - 0.3:
				return r
			phase = (turn % columns) / columns
			groove = sin(pi * phase / 0.56) ** 0.6 if 0 < phase < 0.56 else 0.0
			window = ease((x - low) / 0.2) * ease((high - x) / 0.2)
			return r - NOSE.flute_depth * groove * window

		self.geometry.add(
			"chuck-sleeve",
			self.geometry.lathes.shaped(
				self._bore,
				[(point.x, point.y) for point in profile],
				fluted,
				segments=NOSE.flute_count * columns,
				step=0.04,
			),
			Finish.SATIN_BLACK_METAL,
		)
		self.geometry.add(
			"chuck-capacity",
			self.geometry.lettering.wrapped(
				"1.5-13 mm",
				frame=self._bore,
				radius=radius,
				axial=-4.23,
				angle=radians(-4.0),
				cap_height=0.22,
			),
			Finish.WHITE_PRINT,
		)
		self.geometry.add(
			"chuck-lock",
			self.geometry.lettering.wrapped(
				"LOCK >",
				frame=self._bore,
				radius=radius,
				axial=-4.23,
				angle=radians(42.0),
				cap_height=0.19,
			),
			Finish.WHITE_PRINT,
		)

	def _nose(self) -> None:
		start, end = NOSE.trim_span
		self._turned(
			"chuck-trim",
			[(start, 0.0, 0), (start, 2.12, 0.07), (end, 2.12, 0.07), (end, 0.0, 0)],
			Finish.POLISHED_STEEL,
		)
		# Tapered nose with a mouth the jaws slide in.
		self._turned(
			"chuck-nose",
			[
				(-7.6, 0.0, 0),
				(-7.6, 1.02, 0),
				(-8.1, 1.02, 0.03),
				(-8.1, 1.2, 0.06),
				(-6.66, 2.07, 0.05),
				(-6.66, 0.0, 0),
			],
			Finish.SATIN_BLACK_METAL,
		)

	def _jaws(self) -> None:
		outline = self.geometry.paths.rounded(
			[
				(-8.45, 0.41, 0.045),
				(-7.55, 0.41, 0.045),
				(-7.55, 0.97, 0.045),
				(-8.1, 0.97, 0.08),
				(-8.45, 0.62, 0.09),
			]
		)
		for index in range(3):
			theta = radians(35.0 + 120.0 * index)
			plane = Frame(
				Vector((0, 0, 0)),
				Vector((1, 0, 0)),
				Vector((0, -cos(theta), sin(theta))),
				Vector((0, sin(theta), cos(theta))),
			)
			self.geometry.add(
				f"jaw-{index}",
				self.geometry.slabs.build(plane, outline, span=(-0.23, 0.23), bevel=0.04),
				Finish.POLISHED_STEEL,
			)

	def _bit(self) -> None:
		self.geometry.add(
			"bit",
			self.geometry.helix.bit(
				self._bore,
				tip=NOSE.bit_tip,
				base=NOSE.bit_base,
				flute_end=NOSE.bit_flute_end,
				radius=NOSE.bit_radius,
				lead=NOSE.bit_lead,
			),
			Finish.POLISHED_STEEL,
		)
