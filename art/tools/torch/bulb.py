"""The lamp bulb: collar, screw base, glass envelope, two posts and the filament."""

from __future__ import annotations

from math import asin, cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import BULB, REFLECTOR


class Bulb:
	"""A small lamp that is off, screwed into the bottom of the reflector."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._collar()
		self._base()
		self._envelope()
		self._filament()

	@property
	def _focus(self) -> float:
		"""Position of the filament, at the focus of the parabola."""
		return REFLECTOR.vertex_x - REFLECTOR.focal_length

	@property
	def _floor(self) -> float:
		"""Position of the hole in the bottom of the reflector."""
		return REFLECTOR.vertex_x - REFLECTOR.hole_radius**2 / (4 * REFLECTOR.focal_length)

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self.axis.frame, profile, segments=BULB.segments), finish)

	def _collar(self) -> None:
		front = self._floor - BULB.collar_height
		seat = self._floor - BULB.collar_seat
		flange = REFLECTOR.hole_radius + BULB.flange_overlap
		self._turned(
			"lamp-collar",
			[
				(front, BULB.base_radius - BULB.collar_bite, 0),
				(front, BULB.collar_radius, BULB.collar_edge),
				(seat, BULB.collar_radius, 0),
				(seat, flange, BULB.flange_edge),
				(self._floor + BULB.flange_depth, flange, 0),
			],
			Finish.SATIN_ALUMINIUM,
		)

	def _base(self) -> None:
		"""The screw base with its thread rolled in."""
		front, rear = BULB.base_front, self._floor
		corners = [(front, 0.0, 0), (front, BULB.base_radius, BULB.base_edge)]
		groove, deepest = BULB.thread_groove
		pitch = (rear - front) / BULB.threads
		for turn in range(BULB.threads):
			start = front + turn * pitch
			corners += [
				(start + pitch * groove, BULB.base_radius, BULB.thread_edge),
				(start + pitch * deepest, BULB.base_radius - BULB.thread_depth, BULB.thread_edge),
				(start + pitch, BULB.base_radius, BULB.thread_edge),
			]
		self._turned("lamp-base", corners, Finish.SATIN_ALUMINIUM)

	def _envelope(self) -> None:
		"""A glass globe that narrows into its base."""
		radius = BULB.radius
		start = asin(BULB.neck_radius / radius)
		profile = [PathPoint(BULB.base_front, BULB.neck_radius, 0.0, 1.0)]
		for step in range(BULB.globe_steps + 1):
			angle = start + (pi - start) * step / BULB.globe_steps
			profile.append(
				PathPoint(self._focus + radius * cos(angle), max(0.0, radius * sin(angle)), cos(angle), sin(angle))
			)
		self.geometry.add(
			"lamp-envelope",
			self.geometry.lathes.build(self.axis.frame, profile, segments=BULB.segments),
			Finish.BULB_GLASS,
		)

	def _filament(self) -> None:
		base = self.axis.frame
		angle = radians(BULB.filament_angle_deg)
		# The two posts stand apart across the line of sight.
		across = base.v * cos(angle) + base.w * sin(angle)
		tips = []
		for side in (-1.0, 1.0):
			offset = across * (side * BULB.post_spread / 2)
			post = Frame(base.origin + offset, base.u, base.v, base.w)
			self._post(f"lamp-post-{side:+.0f}", post)
			tips.append(base.origin + base.u * self._focus + offset)
		self.geometry.add(
			"lamp-filament",
			self.geometry.helix.coil(
				Vector(tips[0]),
				Vector(tips[1]),
				radius=BULB.coil_radius,
				turns=BULB.coil_turns,
				wire=BULB.wire_radius,
			),
			Finish.FILAMENT,
		)

	def _post(self, name: str, frame: Frame) -> None:
		profile = self.geometry.paths.rounded(
			[
				(self._focus, 0.0, 0),
				(self._focus, BULB.post_radius, BULB.post_edge),
				(BULB.base_front + BULB.post_root, BULB.post_radius, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(frame, profile, segments=BULB.post_segments), Finish.SATIN_STEEL)
