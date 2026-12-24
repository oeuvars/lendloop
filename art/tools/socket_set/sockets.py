"""The row of sockets."""

from __future__ import annotations

from math import cos, pi, radians

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import SOCKET_SHOTS, SOCKETS


class Sockets:
	"""Turned bodies with a twelve point opening, a knurled band, a black ring and the size."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# The size marks turn to face the hero camera.
		self._facing = radians(-SOCKET_SHOTS["hero"].azimuth_deg)

	def build(self) -> None:
		for index, (size, radius, height, x, y, cap_height, mark_deg) in enumerate(SOCKETS.row):
			axis = Frame(Vector((x, y, 0.0)), Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0)))
			# Each socket is set down at its own rotation.
			self._body(axis, size, radius, height, turned_by=(index * 7) % SOCKETS.segments)
			self._knurl(axis, size, radius)
			self._ring(axis, size, radius)
			self._mark(size, radius, height, (x, y), cap_height, angle=self._facing + radians(mark_deg))

	def _body(self, axis: Frame, size: int, radius: float, height: float, *, turned_by: int) -> None:
		# The opening measures the socket size across its flats.
		apothem = size / 20
		corner = apothem / cos(pi / 6)
		drive = radius * SOCKETS.drive_ratio
		low, high = SOCKETS.knurl_groove
		step = SOCKETS.step_start
		ring_low, ring_high = SOCKETS.ring_groove
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, drive, 0.1),
				(low, drive, 0.02),
				(low, drive - 0.06, 0),
				(high, drive - 0.06, 0),
				(high, drive, 0.02),
				(step, drive, 0.06),
				(step + SOCKETS.step_length, radius, 0.06),
				(ring_low, radius, 0.02),
				(ring_low, radius - 0.05, 0),
				(ring_high, radius - 0.05, 0),
				(ring_high, radius, 0.02),
				(height, radius, 0.07),
				(height, corner + 0.05, 0.02),
				# The radius of these two points stands for the twelve point outline.
				(height - SOCKETS.mouth_chamfer, apothem, 0),
				(height - SOCKETS.cavity_depth, apothem, 0),
				(height - SOCKETS.cavity_depth, 0.0, 0),
			],
			closed=False,
		)

		def hexagon(degrees: float) -> float:
			return apothem / cos(radians(degrees % 60 - 30))

		def opening(_x: float, r: float, turn: int) -> float:
			if abs(r - apothem) > 1e-9:
				return r
			degrees = 360 * ((turn + turned_by) % SOCKETS.segments) / SOCKETS.segments
			return max(hexagon(degrees), hexagon(degrees - 30))

		surface = self.geometry.lathes.shaped(
			axis, [(point.x, point.y) for point in profile], opening, segments=SOCKETS.segments
		)
		surface.crease_deg = SOCKETS.crease_deg
		body = self.geometry.add(f"socket-{size}", surface, Finish.POLISHED_CHROME)
		# The drive end below the step is matte.
		body.data.materials.append(self.geometry.materials.finish(Finish.SATIN_CHROME))
		for polygon in body.data.polygons:
			if polygon.center.z < step + SOCKETS.step_length / 2:
				polygon.material_index = 1

	def _knurl(self, axis: Frame, size: int, radius: float) -> None:
		drive = radius * SOCKETS.drive_ratio
		low, high = SOCKETS.knurl_groove
		self.geometry.add(
			f"socket-knurl-{size}",
			self.geometry.lathes.knurl(
				axis,
				span=(low + 0.035, high - 0.035),
				radius=drive,
				inner=drive - 0.09,
				teeth=round(2 * pi * drive / SOCKETS.tooth_pitch),
				depth=0.035,
			),
			Finish.SATIN_CHROME,
		)

	def _ring(self, axis: Frame, size: int, radius: float) -> None:
		low, high = SOCKETS.ring_groove
		low, high = low + 0.025, high - 0.025
		profile = self.geometry.paths.rounded(
			[
				(low, radius - 0.07, 0.015),
				(low, radius - 0.004, 0.02),
				(high, radius - 0.004, 0.02),
				(high, radius - 0.07, 0.015),
			]
		)
		self.geometry.add(
			f"socket-ring-{size}",
			self.geometry.lathes.build(axis, profile, closed=True),
			Finish.SATIN_BLACK_METAL,
		)

	def _mark(
		self,
		size: int,
		radius: float,
		height: float,
		position: tuple[float, float],
		cap_height: float,
		*,
		angle: float,
	) -> None:
		x, y = position
		# Lettering hangs toward the low end of its axis, so the axis points down.
		around = Frame(Vector((x, y, 0.0)), Vector((0, 0, -1)), Vector((0, -1, 0)), Vector((1, 0, 0)))
		middle = (SOCKETS.ring_groove[1] + height - 0.07) / 2
		self.geometry.add(
			f"socket-size-{size}",
			self.geometry.lettering.wrapped(
				str(size),
				frame=around,
				radius=radius,
				axial=-middle,
				angle=angle,
				cap_height=cap_height,
			),
			Finish.BLACK_PRINT,
		)
