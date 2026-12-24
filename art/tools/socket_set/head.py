"""Ratchet head with its selector, drive and ball detent."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.decals import Decals
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .axis import RatchetAxis
from .constants import RATCHET


class Head:
	"""The round head and what sits on its drive face."""

	def __init__(self, geometry: Geometry, axis: RatchetAxis, decals: Decals) -> None:
		self.geometry = geometry
		self.axis = axis
		self.decals = decals
		self._center = Vector(RATCHET.head)
		#: Height of the face plate above the middle of the head.
		self._face = RATCHET.head_half_depth + 0.01

	def build(self) -> None:
		self._body()
		self._face_plate()
		self._selector()
		self._drive()
		self._arrow()

	def _flat(self, angle_deg: float = 0.0, *, height: float = 0.0) -> Frame:
		"""A frame on the drive face, u turned by the angle and w toward the camera."""
		angle = radians(angle_deg)
		return Frame(
			self._center + self.axis.front * height,
			Vector((cos(angle), 0.0, sin(angle))),
			Vector((-sin(angle), 0.0, cos(angle))),
			self.axis.front,
		)

	def _spindle(self) -> Frame:
		"""A lathe frame whose x is the height above the middle of the head."""
		return Frame(self._center, self.axis.front, Vector((1, 0, 0)), Vector((0, 0, 1)))

	def _body(self) -> None:
		paths = self.geometry.paths
		half = RATCHET.head_half_depth
		recess = Pocket(paths.circle((0.0, 0.0), RATCHET.recess_radius, segments=160), depth=0.2, lip=0.05)
		self.geometry.add(
			"head",
			self.geometry.slabs.build(
				self._flat(),
				paths.circle((0.0, 0.0), RATCHET.head_radius, segments=192),
				span=(-half, half),
				bevel=0.3,
				end_pockets=[recess],
			),
			Finish.POLISHED_CHROME,
		)

	def _screw_positions(self) -> list[tuple[float, float]]:
		return [
			(RATCHET.screw_orbit * cos(radians(angle)), RATCHET.screw_orbit * sin(radians(angle)))
			for angle in RATCHET.screw_degs
		]

	def _face_plate(self) -> None:
		paths = self.geometry.paths
		seats = [
			Pocket(paths.circle(position, RATCHET.screw_radius + 0.03), depth=0.18, lip=0.02)
			for position in self._screw_positions()
		]
		self.geometry.add(
			"face-plate",
			self.geometry.slabs.build(
				self._flat(),
				paths.circle((0.0, 0.0), RATCHET.plate_radius, segments=160),
				span=(RATCHET.head_half_depth - 0.19, self._face),
				bevel=(0.01, 0.05),
				end_pockets=seats,
			),
			Finish.BRUSHED_ALUMINIUM,
		)
		for index, (x, z) in enumerate(self._screw_positions()):
			face = self._flat(height=self._face)
			frame = Frame(face.point(x, z, 0.0), face.u, face.v, face.w)
			self.geometry.add(
				f"head-screw-{index}",
				self.geometry.hardware.screw(
					frame, radius=RATCHET.screw_radius, angle=0.7 + 1.4 * index, sink=0.03
				),
				Finish.SATIN_METAL,
			)

	def _selector(self) -> None:
		lathes = self.geometry.lathes
		paths = self.geometry.paths
		base = self._face + 0.02
		self.geometry.add(
			"selector-hub",
			lathes.build(
				self._spindle(),
				paths.rounded(
					[(base, 0.0, 0), (base, 0.72, 0.01), (base + 0.27, 0.72, 0.07), (base + 0.27, 0.0, 0)],
					closed=False,
				),
			),
			Finish.SATIN_BLACK_METAL,
		)
		self.geometry.add(
			"selector-knurl",
			lathes.knurl(
				self._spindle(), span=(base + 0.02, base + 0.2), radius=0.79, inner=0.6, teeth=64, depth=0.05
			),
			Finish.SATIN_BLACK_METAL,
		)
		lever = self._flat(RATCHET.lever_deg)
		self.geometry.add(
			"selector-lever",
			self.geometry.slabs.build(
				lever,
				paths.rounded([(0.4, -0.32, 0.15), (1.62, -0.24, 0.22), (1.62, 0.24, 0.22), (0.4, 0.32, 0.15)]),
				span=(base + 0.04, base + 0.3),
				bevel=(0.02, 0.09),
			),
			Finish.SATIN_BLACK_METAL,
		)
		grip = self._flat(RATCHET.lever_deg, height=base + 0.3)
		self.geometry.add(
			"selector-ribs",
			self.geometry.hardware.ribs(
				Frame(grip.point(1.22, 0.0, 0.0), grip.u, grip.v, grip.w),
				count=4,
				pitch=0.13,
				width=0.065,
				length=0.3,
				height=0.04,
			),
			Finish.SATIN_BLACK_METAL,
		)

	def _drive(self) -> None:
		paths = self.geometry.paths
		start, end = RATCHET.drive_span
		self.geometry.add(
			"drive-boss",
			self.geometry.lathes.build(
				self._spindle(),
				paths.rounded(
					[(start - 0.16, 0.0, 0), (start - 0.16, 0.55, 0), (start - 0.02, 0.55, 0.05), (start - 0.02, 0.0, 0)],
					closed=False,
				),
			),
			Finish.POLISHED_STEEL,
		)
		square = self._flat(RATCHET.drive_deg)
		size = RATCHET.drive_size
		self.geometry.add(
			"drive-square",
			self.geometry.slabs.build(
				square,
				paths.box((0.0, 0.0), (size, size), 0.14),
				span=(start, end),
				bevel=(0.02, 0.11),
			),
			Finish.POLISHED_CHROME,
		)
		radius = RATCHET.ball_radius
		# The ball shows on the upper side of the square.
		outward = square.v
		origin = self._center + self.axis.front * (start + end) / 2 + outward * (size / 2 - radius * 0.4)
		side = square.u
		sphere = [
			PathPoint(radius * cos(angle), radius * sin(angle), cos(angle), sin(angle))
			for angle in (pi * (1 - step / 32) for step in range(33))
		]
		self.geometry.add(
			"ball-detent",
			self.geometry.lathes.build(Frame(origin, outward, side, outward.cross(side)), sphere, segments=128),
			Finish.POLISHED_STEEL,
		)

	def _arrow(self) -> None:
		radius, start, end = RATCHET.arrow
		face = self._flat(height=self._face)
		self.geometry.add(
			"arrow-arc",
			self.decals.arc(frame=face, radius=radius, width=0.055, start_deg=start, end_deg=end),
			Finish.BLACK_PRINT,
		)
		angle = radians(end)
		radial = (cos(angle), sin(angle))
		onward = (-sin(angle), cos(angle))
		base = (radius * radial[0], radius * radial[1])
		self.geometry.add(
			"arrow-head",
			self.decals.polygon(
				[
					(base[0] + radial[0] * 0.11, base[1] + radial[1] * 0.11),
					(base[0] + onward[0] * 0.22, base[1] + onward[1] * 0.22),
					(base[0] - radial[0] * 0.11, base[1] - radial[1] * 0.11),
				],
				frame=face,
			),
			Finish.BLACK_PRINT,
		)
