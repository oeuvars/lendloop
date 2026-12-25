"""A round wire bent through a run of points."""

from __future__ import annotations

from math import ceil, cos, pi, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Quaternion, Vector

from geometry.surface import Surface

from .constants import CLAMP


class Wire:
	"""Sweeps a circle along straight runs joined by arcs."""

	def build(self, corners: list[Vector]) -> Surface:
		path = self._bent(corners)
		surface = Surface()
		rings = []
		tangent = (path[1] - path[0]).normalized()
		side = tangent.orthogonal().normalized()
		for index, point in enumerate(path):
			heading = (path[min(index + 1, len(path) - 1)] - path[max(index - 1, 0)]).normalized()
			# Carried along without twisting, so the faces of the sweep stay straight.
			side = tangent.rotation_difference(heading) @ side
			tangent = heading
			other = tangent.cross(side)
			ring = []
			for step in range(CLAMP.segments):
				angle = 2 * pi * step / CLAMP.segments
				outward = side * cos(angle) + other * sin(angle)
				ring.append(surface.vertex(point + outward * CLAMP.wire, outward))
			rings.append(ring)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		for end, ring, facing in ((path[0], rings[0], path[0] - path[1]), (path[-1], rings[-1], path[-1] - path[-2])):
			normal = facing.normalized()
			surface.face([surface.vertex(end + (surface.vertices[index] - end), normal) for index in ring])
		return surface

	def _bent(self, corners: list[Vector]) -> list[Vector]:
		"""The centre line with every inner corner rounded."""
		path = [corners[0]]
		for previous, corner, following in zip(corners, corners[1:], corners[2:]):
			back, ahead = previous - corner, following - corner
			opening = back.angle(ahead)
			longest = CLAMP.bend_share * min(back.length, ahead.length)
			reach = min(CLAMP.bend / tan(opening / 2), longest)
			radius = reach * tan(opening / 2)
			start = corner + back.normalized() * reach
			end = corner + ahead.normalized() * reach
			center = corner + (back.normalized() + ahead.normalized()).normalized() * (radius / sin(opening / 2))
			arm, last = start - center, end - center
			sweep = arm.angle(last)
			axis = arm.cross(last).normalized()
			steps = max(2, ceil(sweep / radians(CLAMP.bend_step_deg)))
			path.extend(center + Quaternion(axis, sweep * step / steps) @ arm for step in range(steps + 1))
		path.append(corners[-1])
		return path
