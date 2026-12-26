"""The thermometer: the dial toward the camera with its scale and its stem down the inside of the wall."""

from __future__ import annotations

from math import cos, isclose, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .axis import Axis
from .constants import DIAL, PRESERVING_PAN_SHOTS, PROBE, SCALE


class Thermometer:
	"""An off-white case that faces the camera on a steel stem that stays clear of the wall."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis
		shot = PRESERVING_PAN_SHOTS["hero"]
		turn, lift = radians(shot.azimuth_deg), radians(shot.elevation_deg)
		#: Unit vector from the dial to the camera.
		self._facing = Vector((-sin(turn) * cos(lift), -cos(turn) * cos(lift), sin(lift)))
		up = (axis.up - self._facing * self._facing.z).normalized()
		#: The plane of the dial: u to the right, v up and w to the camera.
		height, radius = PROBE.elbow
		middle = axis.point(PROBE.angle, radius, height) + self._facing * PROBE.neck
		self._face = Frame(middle, up.cross(self._facing), up, self._facing)

	def build(self) -> None:
		self._case()
		self._ticks()
		self._words()
		self._pointer()
		self._stem()

	def _case(self) -> None:
		back, floor, front = DIAL.levels
		rear, outer, inner = DIAL.edges
		corners: list[Corner] = [
			(back, 0.0, 0),
			(back, DIAL.radius, rear),
			(front, DIAL.radius, outer),
			(front, DIAL.face, inner),
			(floor, DIAL.face, inner),
			(floor, 0.0, 0),
		]
		# Turned about the w axis of the dial.
		turned = Frame(self._face.origin, self._face.w, self._face.u, self._face.v)
		surface = self.geometry.lathes.build(turned, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add("dial-case", surface, Finish.OFF_WHITE_PLASTIC)

	def _ticks(self) -> None:
		low, high = SCALE.ends
		step, long_step, _ = SCALE.steps
		for number in range(round((high - low) / step) + 1):
			temperature = low + number * step
			length, width = SCALE.long if (temperature - low) % long_step == 0 else SCALE.short
			angle = self._angle(temperature)
			tick = self._print(angle, SCALE.radius - length / 2, turned=angle)
			self._add(f"dial-tick-{number + 1}", self.geometry.lettering.bar(frame=tick, width=width, height=length))

	def _words(self) -> None:
		low, high = SCALE.ends
		step = SCALE.steps[2]
		for number in range(round((high - low) / step) + 1):
			temperature = low + number * step
			angle = self._angle(temperature)
			radius = SCALE.top_number_radius if isclose(angle, 0.0) else SCALE.number_radius
			self._word(f"dial-number-{number + 1}", f"{temperature:.0f}", angle, radius)
		unit, height = SCALE.unit
		self._word("dial-unit", unit, 0.0, height, cap_height=SCALE.unit_height)

	def _word(self, name: str, text: str, angle: float, radius: float, *, cap_height: float = SCALE.cap_height) -> None:
		frame = self._print(angle, radius)
		self._add(name, self.geometry.lettering.flat(text, frame=frame, cap_height=cap_height))

	def _pointer(self) -> None:
		angle = radians(self._angle(SCALE.setting))
		along, side = (sin(angle), cos(angle)), (cos(angle), -sin(angle))
		length, tail = SCALE.pointer
		wide, narrow = (width / 2 for width in SCALE.pointer_widths)
		ends = ((-tail, -wide), (length, -narrow), (length, narrow), (-tail, wide))
		corners: list[Corner] = [
			(along[0] * far + side[0] * out, along[1] * far + side[1] * out, SCALE.edge * 2) for far, out in ends
		]
		face = self._face.point(0.0, 0.0, DIAL.levels[1])
		frame = Frame(face, self._face.u, self._face.v, self._face.w)
		surface = self.geometry.slabs.build(
			frame, self.geometry.paths.rounded(corners), span=SCALE.pointer_span, bevel=SCALE.edge
		)
		self.geometry.add("dial-pointer", surface, Finish.MATTE_BLACK)
		radius, front = SCALE.hub
		profile = self.geometry.paths.rounded(
			[(0.0, radius, 0), (front, radius, SCALE.edge * 3), (front, 0.0, 0)], closed=False
		)
		hub = Frame(face, self._face.w, self._face.u, self._face.v)
		self.geometry.add("dial-hub", self.geometry.lathes.build(hub, profile), Finish.MATTE_BLACK)

	def _angle(self, temperature: float) -> float:
		low, high = SCALE.ends
		return SCALE.sweep_deg * (2 * (temperature - low) / (high - low) - 1)

	def _print(self, angle: float, radius: float, *, turned: float = 0.0) -> Frame:
		"""A frame on the face, radius from the middle at that angle, with its v axis turned clockwise."""
		at, turn = radians(angle), radians(turned)
		return Frame(
			self._face.point(radius * sin(at), radius * cos(at), DIAL.levels[1]),
			self._face.direction(cos(turn), -sin(turn), 0.0),
			self._face.direction(sin(turn), cos(turn), 0.0),
			self._face.w,
		)

	def _add(self, name: str, surface: Surface) -> None:
		self.geometry.add(name, surface, Finish.DARK_PRINT)

	def _stem(self) -> None:
		elbow_height, elbow_radius = PROBE.elbow
		tip_height, tip_radius = PROBE.tip
		behind = self._face.point(0.0, 0.0, DIAL.levels[0] + DIAL.stem_depth)
		corners = [
			(behind, 0.0),
			(self._axis.point(PROBE.angle, elbow_radius, elbow_height), PROBE.bend),
			(self._axis.point(PROBE.angle, tip_radius, tip_height), 0.0),
		]
		line = self.geometry.bends.line(corners, spacing=PROBE.spacing)
		self.geometry.add("probe", self.geometry.sweeps.round(line, PROBE.radius), Finish.SATIN_STEEL)
