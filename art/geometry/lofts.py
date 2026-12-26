"""Skins over runs of closed outlines, for parts whose section tilts or tapers."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import TESSELLATION
from .surface import Surface
from .types import PathPoint, Section


class Lofts:
	"""Joins outlines of equal point counts, point n to point n, and closes both ends flat.

	Both ends are rounded the way Slabs rounds its faces. As there, the outlines at
	the ends must be filleted with radii larger than the edge radius. The depth from
	each end section to its neighbour, square to the end face, must also be at least
	the edge radius of that end, and in a loft of two sections at least both radii
	together, or the rings cross and the skin folds through itself. Nothing checks it.
	"""

	def build(self, sections: list[Section], *, bevel: float | tuple[float, float]) -> Surface:
		start_radius, end_radius = bevel if isinstance(bevel, tuple) else (bevel, bevel)
		placed = [[section.frame.point(point.x, point.y, 0.0) for point in section.outline] for section in sections]
		surface = Surface()
		rings = self._end(surface, sections[0], placed[0], placed[1], start_radius)
		for section, previous, own, following in zip(sections[1:-1], placed, placed[1:], placed[2:]):
			rings.append(
				[
					surface.vertex(position, self._side(section, point, after - before))
					for point, before, position, after in zip(section.outline, previous, own, following)
				]
			)
		rings.extend(reversed(self._end(surface, sections[-1], placed[-1], placed[-2], end_radius)))
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		surface.face(rings[0])
		surface.face(rings[-1])
		return surface

	def _end(
		self,
		surface: Surface,
		section: Section,
		own: list[Vector],
		neighbour: list[Vector],
		radius: float,
	) -> list[list[int]]:
		"""The rings of one rounded end, from the flat face out to the side."""
		outward = section.frame.w.normalized()
		if sum((far - near).dot(outward) for near, far in zip(own, neighbour)) > 0:
			outward = -outward
		segments = TESSELLATION.bevel_segments
		rings = []
		for step in range(segments + 1):
			angle = pi / 2 * (1 - step / segments)
			ring = []
			for point, near, far in zip(section.outline, own, neighbour):
				run = (far - near).normalized()
				inward = -section.frame.direction(point.nx, point.ny, 0.0)
				# The run is followed until it is as deep under the face as the round asks.
				position = (
					near
					+ inward * (radius * (1 - cos(angle)))
					+ run * (radius * (1 - sin(angle)) / -run.dot(outward))
				)
				normal = self._side(section, point, run) * cos(angle) + outward * sin(angle)
				ring.append(surface.vertex(position, normal.normalized()))
			rings.append(ring)
		return rings

	def _side(self, section: Section, point: PathPoint, run: Vector) -> Vector:
		"""Outward normal of the skin where it leaves an outline in the direction of run."""
		tangent = section.frame.direction(-point.ny, point.nx, 0.0)
		normal = tangent.cross(run).normalized()
		return normal if normal.dot(section.frame.direction(point.nx, point.ny, 0.0)) >= 0 else -normal
