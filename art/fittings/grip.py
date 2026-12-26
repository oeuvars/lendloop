"""The black grip with ring grooves that the tools share."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import GRIP
from .types import GripSpec


class Grip:
	"""Turns a grip from its start to its far end, so that all grips are one grip in different sizes."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: GripSpec) -> None:
		radius = spec.radius
		floor = radius * (1 - GRIP.groove_depth)
		root = radius * GRIP.root_edge
		edge = radius * GRIP.groove_edge
		corners: list[Corner] = [(0.0, 0.0, 0), (0.0, radius, root)]
		for index in range(spec.grooves):
			low = radius * (GRIP.groove_start + index * GRIP.groove_pitch)
			high = low + radius * GRIP.groove_width
			corners += [(low, radius, edge), (low, floor, edge), (high, floor, edge), (high, radius, edge)]
		end = radius * GRIP.end_round if spec.free_end else root
		corners += [(spec.length, radius, end), (spec.length, 0.0, 0)]
		heading = Vector(spec.heading).normalized()
		# A grip is round all the way, so any direction square to its axis will do.
		side = heading.orthogonal().normalized()
		surface = self.geometry.lathes.build(
			Frame(Vector(spec.start), heading, side, heading.cross(side)),
			self.geometry.paths.rounded(corners, closed=False),
		)
		self.geometry.add(spec.name, surface, Finish.MATTE_BLACK)
