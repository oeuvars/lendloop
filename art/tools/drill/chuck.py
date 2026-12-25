"""Matte black keyless chuck with a steel nose, three jaws and the twist bit."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .axis import Axis
from .constants import BIT, CHUCK, COLLAR, SPINDLE


class Chuck:
	"""Everything in front of the torque collar."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._spindle()
		self._sleeve()
		self._nose()
		self._jaws()
		self._bit()

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self.axis.bore, profile), finish)

	def _spindle(self) -> None:
		"""Seen only through the shadow gaps."""
		front, rear = COLLAR.span
		self._turned(
			"collar-spindle",
			[
				(front - SPINDLE.lead, 0.0, 0),
				(front - SPINDLE.lead, SPINDLE.throat_radius, 0),
				(front + SPINDLE.step, SPINDLE.throat_radius, 0),
				(front + SPINDLE.step, SPINDLE.collar_radius, SPINDLE.step_edge),
				(rear + SPINDLE.tail, SPINDLE.collar_radius, 0),
			],
			Finish.MATTE_BLACK,
		)
		self._turned(
			"chuck-spindle",
			[
				(CHUCK.cone_end + SPINDLE.inset, 0.0, 0),
				(CHUCK.cone_end + SPINDLE.inset, SPINDLE.nose_radius, 0),
				(SPINDLE.shoulder, SPINDLE.radius, 0),
				(front, SPINDLE.radius, 0),
			],
			Finish.MATTE_BLACK,
		)

	def _sleeve(self) -> None:
		radius = CHUCK.radius
		rear, end = CHUCK.lip_span
		front, back = CHUCK.flange_span
		self._turned(
			"chuck-flange",
			[
				(front, CHUCK.inner, 0),
				(front, CHUCK.flange_radius, CHUCK.flange_edge),
				(back, CHUCK.flange_radius, 0),
			],
			Finish.TURNED_BLACK,
		)
		self._turned(
			"chuck-lip",
			[
				(rear, CHUCK.inner, 0),
				(rear, radius, CHUCK.lip_edges[0]),
				(end, radius, CHUCK.lip_edges[1]),
				(end, CHUCK.inner, 0),
			],
			Finish.TURNED_BLACK,
		)
		self.geometry.add(
			"chuck-knurl",
			self.geometry.lathes.knurl(
				self.axis.bore,
				span=CHUCK.knurl_span,
				radius=radius,
				inner=CHUCK.inner,
				teeth=CHUCK.knurl_teeth,
				depth=CHUCK.knurl_depth,
			),
			Finish.TURNED_BLACK,
		)
		front, back = CHUCK.ring_span
		self._turned(
			"chuck-cone",
			[
				(CHUCK.cone_end, CHUCK.nose_radius - CHUCK.cone_inset, 0),
				(CHUCK.cone_end, CHUCK.cone_radius, CHUCK.cone_tip_edge),
				(front, radius, CHUCK.cone_edge),
				(back, radius, CHUCK.cone_back_edge),
				(back, CHUCK.inner, 0),
			],
			Finish.TURNED_BLACK,
		)

	def _nose(self) -> None:
		floor = CHUCK.nose_end + CHUCK.mouth_depth
		self._turned(
			"chuck-nose",
			[
				(floor, CHUCK.mouth_radius, 0),
				(CHUCK.nose_end, CHUCK.mouth_radius, CHUCK.mouth_edge),
				(CHUCK.nose_end, CHUCK.nose_radius, CHUCK.nose_edge),
				(CHUCK.cone_end + CHUCK.nose_overlap, CHUCK.nose_radius, 0),
			],
			Finish.SATIN_STEEL,
		)
		self._turned(
			"chuck-mouth",
			[(floor, 0.0, 0), (floor, CHUCK.mouth_radius, 0)],
			Finish.MATTE_BLACK,
		)

	def _jaws(self) -> None:
		outline = self.geometry.paths.rounded(list(CHUCK.jaw))
		bore = self.axis.bore
		for index in range(CHUCK.jaw_count):
			theta = radians(CHUCK.jaw_angle_deg + 360.0 / CHUCK.jaw_count * index)
			radial = bore.v * cos(theta) + bore.w * sin(theta)
			tangent = bore.w * cos(theta) - bore.v * sin(theta)
			half = CHUCK.jaw_width / 2
			self.geometry.add(
				f"jaw-{index}",
				self.geometry.slabs.build(
					Frame(Vector((0, 0, 0)), bore.u, radial, tangent),
					outline,
					span=(-half, half),
					bevel=CHUCK.jaw_edge,
				),
				Finish.SATIN_STEEL,
			)

	def _bit(self) -> None:
		self.geometry.add(
			"bit",
			self.geometry.helix.bit(
				self.axis.bore,
				tip=BIT.tip,
				base=BIT.base,
				flute_end=BIT.flute_end,
				radius=BIT.radius,
				lead=BIT.lead,
			),
			Finish.SATIN_STEEL,
		)
