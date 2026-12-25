"""Rounded edges that follow the tube."""

from __future__ import annotations

from collections.abc import Callable
from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.surface import Surface
from geometry.types import PathPoint, Wrapping

from .constants import ROLL


class Edge:
	"""Rolls a surface that lies on the tube over its outline and drops a wall from there.

	Outlines are given as (axial, arc across).
	"""

	def __init__(self, wrapping: Wrapping) -> None:
		self.wrapping = wrapping

	def build(
		self,
		surface: Surface,
		outline: list[PathPoint],
		*,
		radius: float,
		height: float,
		outward: float,
		foot: Callable[[PathPoint], Vector],
	) -> None:
		"""outward is 1 round a hole, where the roll reaches out onto the surface, and -1 round a raised part.

		radius rounds the edge, height is that of the surface above the tube and foot
		places the bottom of the wall under a point of the outline.
		"""
		rings = []
		for step in range(ROLL.steps + 1):
			turn = pi / 2 * step / ROLL.steps
			offset = outward * radius * (1 - sin(turn))
			sink = radius * (1 - cos(turn))
			ring = []
			for point in outline:
				axial, across = point.x + point.nx * offset, point.y + point.ny * offset
				lean = -outward * sin(turn)
				normal = self.wrapping.direction(across, point.ny * lean, -point.nx * lean, cos(turn))
				ring.append(surface.vertex(self.wrapping.point(across, -axial, height - sink), normal))
			rings.append(ring)
		bottom = []
		for point in outline:
			normal = self.wrapping.direction(point.y, -outward * point.ny, outward * point.nx, 0.0)
			bottom.append(surface.vertex(foot(point), normal))
		rings.append(bottom)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
