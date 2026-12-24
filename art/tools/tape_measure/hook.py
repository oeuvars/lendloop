"""End hook."""

from __future__ import annotations

from math import asin, cos, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import BLADE, HOOK, ZERO_X
from .section import BladeSection


class Hook:
	"""A strap on top of the blade, a flange bent down at its end and two rivets."""

	def __init__(self, geometry: Geometry, section: BladeSection) -> None:
		self.geometry = geometry
		self.section = section
		self._end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))

	def build(self) -> None:
		self._flange()
		self._strap()
		self._rivets()
		self._bead()

	def _flange(self) -> None:
		half = HOOK.flange_half_width
		bottom = BLADE.underside - HOOK.drop
		corners = [(-half, bottom, HOOK.corner), (half, bottom, HOOK.corner)]
		corners += self.section.arc(half_width=half, offset=BLADE.thickness, corner=0.035)
		self.geometry.add(
			"hook-flange",
			self.geometry.slabs.build(
				self._end,
				self.geometry.paths.rounded(corners),
				span=(ZERO_X, ZERO_X + HOOK.flange_thickness),
				bevel=0.025,
			),
			Finish.SATIN_METAL,
		)

	def _strap(self) -> None:
		low = BLADE.thickness + 0.002
		outline = self.geometry.paths.rounded(
			self.section.band(
				half_width=BLADE.half_width, low=low, high=low + HOOK.strap_thickness, corner=0.022
			)
		)
		self.geometry.add(
			"hook-strap",
			self.geometry.slabs.build(
				self._end, outline, span=(ZERO_X, ZERO_X + HOOK.strap_length), bevel=0.016
			),
			Finish.SATIN_METAL,
		)

	def _rivets(self) -> None:
		for index, (distance, y) in enumerate(HOOK.rivets):
			normal = Vector((0.0, -self.section.slope(y), 1.0)).normalized()
			across = Vector((1.0, 0.0, 0.0))
			origin = Vector((ZERO_X + distance, y, self.section.top(y) + 0.002 + HOOK.strap_thickness))
			axis = Frame(origin, normal, across, normal.cross(across))
			self.geometry.add(
				f"hook-rivet-{index}",
				self.geometry.lathes.build(axis, self._dome(), segments=128),
				Finish.POLISHED_CHROME,
			)
			radius = HOOK.rivet_radius
			seat = self.geometry.paths.rounded(
				[
					(-0.02, radius + 0.002, 0),
					(-0.02, radius + HOOK.rivet_seat, 0),
					(0.01, radius + HOOK.rivet_seat, 0.006),
					(0.01, radius + 0.002, 0),
				]
			)
			self.geometry.add(
				f"hook-rivet-seat-{index}",
				self.geometry.lathes.build(axis, seat, closed=True, segments=128),
				Finish.SATIN_BLACK_METAL,
			)

	def _dome(self) -> list[PathPoint]:
		"""Profile of a spherical rivet head with a short neck under it."""
		radius, height = HOOK.rivet_radius, HOOK.rivet_height
		curve = (radius * radius + height * height) / (2 * height)
		spread = asin(radius / curve)
		neck = 0.012
		profile = [
			PathPoint(-0.03, 0.0, -1.0, 0.0),
			PathPoint(-0.03, radius, -1.0, 0.0),
			PathPoint(-0.03, radius, 0.0, 1.0),
			PathPoint(neck, radius, 0.0, 1.0),
		]
		for step in range(17):
			angle = spread * (1 - step / 16)
			profile.append(
				PathPoint(neck + curve * (cos(angle) - cos(spread)), curve * sin(angle), cos(angle), sin(angle))
			)
		return profile

	def _bead(self) -> None:
		"""A raised rib across the outer face of the flange, which stiffens the sheet."""
		width, height, rise = HOOK.bead
		face = Frame(Vector((ZERO_X, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((-1, 0, 0)))
		middle = BLADE.underside - HOOK.drop / 2
		self.geometry.add(
			"hook-bead",
			self.geometry.slabs.build(
				face,
				self.geometry.paths.box((0.0, middle), (width, height), height * 0.49),
				span=(-0.02, rise),
				bevel=(0.01, rise * 0.95),
			),
			Finish.SATIN_METAL,
		)
