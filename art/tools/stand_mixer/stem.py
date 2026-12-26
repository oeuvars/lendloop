"""The shaft that the three tools share: a collar, the shaft and the pin that locks it in the drive."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import STEM


class Stem:
	"""Stands upright on a tool at a given place."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, name: str, *, foot: Vector, end: float) -> None:
		"""A shaft from the underside of its collar at foot up to the height end."""
		radius, height = STEM.collar
		length = end - foot.z
		upright = Frame(foot, Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)))
		self._turned(
			f"{name}-stem",
			upright,
			[
				(0.0, 0.0, 0.0),
				(0.0, radius, STEM.collar_edge / 2),
				(height, radius, STEM.collar_edge),
				(height, STEM.radius, STEM.shoulder_edge),
				(length, STEM.radius, STEM.chamfer),
				(length, 0.0, 0.0),
			],
		)
		heading = Vector(STEM.pin_heading).normalized()
		pin = Frame(
			Vector((foot.x, foot.y, end - STEM.pin_depth)),
			heading,
			Vector((0.0, 0.0, 1.0)),
			heading.cross(Vector((0.0, 0.0, 1.0))),
		)
		reach = STEM.radius + STEM.pin_reach
		self._turned(
			f"{name}-pin",
			pin,
			[(0.0, STEM.pin_radius, 0.0), (reach, STEM.pin_radius, STEM.pin_radius / 2), (reach, 0.0, 0.0)],
		)

	def _turned(self, name: str, axis: Frame, corners: list[Corner]) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
