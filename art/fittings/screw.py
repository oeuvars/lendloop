"""The button head screw with a hexagonal recess that the tools share."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket

from .constants import SCREW
from .types import ScrewSpec


class Screw:
	"""Builds a steel head on the face it sits on, so that all screws are one screw in different sizes."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: ScrewSpec) -> None:
		paths = self.geometry.paths
		radius = spec.radius
		turns = [2 * pi * step / SCREW.socket_corners for step in range(SCREW.socket_corners)]
		reach, fillet = radius * SCREW.socket, radius * SCREW.socket_corner
		recess = paths.rounded([(reach * cos(turn), reach * sin(turn), fillet) for turn in turns])
		outward = Vector(spec.outward).normalized()
		upright = Vector((0.0, 0.0, 1.0))
		up = (upright - outward * upright.dot(outward)).normalized()
		self.geometry.add(
			spec.name,
			self.geometry.slabs.build(
				Frame(Vector(spec.seat), up.cross(outward), up, outward),
				paths.circle((0.0, 0.0), radius, segments=SCREW.segments),
				span=(-radius * SCREW.sink, radius * SCREW.height),
				bevel=(SCREW.foot_edge, radius * SCREW.edge),
				end_pockets=[Pocket(recess, depth=radius * SCREW.socket_depth, lip=radius * SCREW.socket_lip)],
			),
			spec.finish,
		)
