"""Concentric dial on the front plate."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import CASE, DIAL


class Dial:
	"""Printed scale ring, black ring, knurl, turned disc and hub in one round recess."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		x, z = DIAL.center
		# The axis points out of the front plate, so lathe x is the height above it.
		self._axis = Frame(Vector((x, -CASE.plate_face, z)), Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)))

	def recess(self) -> Pocket:
		"""Cut the front plate needs for the dial."""
		return Pocket(
			self.geometry.paths.circle(DIAL.center, DIAL.recess_radius, segments=192),
			depth=DIAL.recess_depth,
			lip=0.06,
		)

	def build(self) -> None:
		self._floor()
		self._ring("dial-scale-ring", DIAL.scale_ring, 0.04, Finish.SATIN_METAL)
		self._ring("dial-black-ring", DIAL.black_ring, 0.025, Finish.SATIN_BLACK_METAL)
		self._knurl()
		self._ring("dial-bezel", DIAL.bezel, 0.025, Finish.POLISHED_STEEL)
		self._disc()
		self._hub()
		self._metres()
		self._feet()

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self._axis, profile), finish)

	def _floor(self) -> None:
		bottom = -DIAL.recess_depth + 0.002
		radius = DIAL.recess_radius - 0.03
		self._turned(
			"dial-floor",
			[(bottom, 0.0, 0), (bottom, radius, 0), (DIAL.seat, radius, 0.01), (DIAL.seat, 0.0, 0)],
			Finish.BLACK_POLYMER,
		)

	def _ring(self, name: str, ring: tuple[float, float, float], bevel: float, finish: Finish) -> None:
		inner, outer, top = ring
		profile = self.geometry.paths.rounded(
			[
				(DIAL.seat, inner, 0.005),
				(DIAL.seat, outer, 0.005),
				(top, outer, bevel),
				(top, inner, bevel),
			]
		)
		self.geometry.add(name, self.geometry.lathes.build(self._axis, profile, closed=True), finish)

	def _knurl(self) -> None:
		inner, outer, top = DIAL.knurl
		self.geometry.add(
			"dial-knurl",
			self.geometry.lathes.knurl(
				self._axis,
				span=(DIAL.seat, top),
				radius=outer,
				inner=inner,
				teeth=DIAL.knurl_teeth,
				depth=DIAL.knurl_depth,
			),
			Finish.SATIN_BLACK_METAL,
		)

	def _disc(self) -> None:
		"""A disc whose face carries fine concentric turning grooves."""
		seat, top, radius = DIAL.seat, DIAL.disc_top, DIAL.disc_radius
		profile = [
			PathPoint(seat, 0.0, -1.0, 0.0),
			PathPoint(seat, radius, -1.0, 0.0),
			PathPoint(seat, radius, 0.0, 1.0),
		]
		fillet = 0.02
		for step in range(7):
			angle = pi / 2 * step / 6
			profile.append(
				PathPoint(
					top - fillet + fillet * sin(angle),
					radius - fillet + fillet * cos(angle),
					sin(angle),
					cos(angle),
				)
			)
		start = radius - fillet
		count = round((start - DIAL.groove_inner) / DIAL.groove_pitch)
		pitch = (start - DIAL.groove_inner) / count
		samples = 12
		for index in range(1, count * samples + 1):
			travelled = index * pitch / samples
			phase = 2 * pi * travelled / pitch
			height = top - DIAL.groove_depth / 2 * (1 - cos(phase))
			# Derivative of the height with respect to the radius.
			gradient = DIAL.groove_depth / 2 * (2 * pi / pitch) * sin(phase)
			length = (1 + gradient * gradient) ** 0.5
			profile.append(PathPoint(height, start - travelled, 1 / length, -gradient / length))
		profile.append(PathPoint(top, 0.0, 1.0, 0.0))
		self.geometry.add("dial-disc", self.geometry.lathes.build(self._axis, profile), Finish.TURNED_DIAL)

	def _hub(self) -> None:
		self._ring("dial-hub-ring", DIAL.hub_ring, 0.03, Finish.SATIN_BLACK_METAL)
		radius = DIAL.cap_radius
		self._turned(
			"dial-cap",
			[(DIAL.seat, 0.0, 0), (DIAL.seat, radius, 0), (0.1, radius, 0.06), (0.17, 0.0, 0)],
			Finish.POLISHED_STEEL,
		)

	def _around(self, angle_deg: float, radius: float) -> Frame:
		"""A printing frame on the scale ring, turned so that text stays readable."""
		angle = radians(angle_deg)
		x, z = DIAL.center
		outward = Vector((cos(angle), 0.0, sin(angle)))
		# Text on the lower half is turned over so it still reads left to right.
		up = outward if sin(angle) >= 0 else -outward
		right = Vector((up.z, 0.0, -up.x))
		origin = Vector((x, -CASE.plate_face - DIAL.scale_ring[2], z)) + outward * radius
		return Frame(origin, right, up, Vector((0, -1, 0)))

	def _tick(self, name: str, angle_deg: float, *, length: float, width: float, finish: Finish) -> None:
		frame = self._around(angle_deg, DIAL.tick_radius - length / 2)
		self.geometry.add(name, self.geometry.lettering.bar(frame=frame, width=width, height=length), finish)

	def _label(self, name: str, text: str, angle_deg: float, finish: Finish) -> None:
		frame = self._around(angle_deg, DIAL.numeral_radius)
		self.geometry.add(
			name,
			self.geometry.lettering.flat(text, frame=frame, cap_height=DIAL.numeral_height),
			finish,
		)

	def _metres(self) -> None:
		start, end = DIAL.metre_arc
		for tenth in range(51):
			angle = start + (end - start) * tenth / 50
			length = 0.15 if tenth % 10 == 0 else 0.11 if tenth % 5 == 0 else 0.065
			self._tick(f"metre-tick-{tenth}", angle, length=length, width=0.022, finish=Finish.BLACK_PRINT)
		for metre in range(6):
			angle = start + (end - start) * metre / 5
			self._label(f"metre-{metre}", str(metre), angle, Finish.BLACK_PRINT)
		self._label("metre-unit", "m", 180.0, Finish.BLACK_PRINT)

	def _feet(self) -> None:
		start, end = DIAL.foot_arc
		for foot in range(17):
			angle = start + (end - start) * foot / 16
			length = 0.15 if foot % 4 == 0 else 0.08
			self._tick(f"foot-tick-{foot}", angle, length=length, width=0.022, finish=Finish.RED_PRINT)
			if foot % 4 == 0:
				self._label(f"foot-{foot}", str(foot), angle, Finish.RED_PRINT)
		self._label("foot-unit", "ft", 0.0, Finish.RED_PRINT)
