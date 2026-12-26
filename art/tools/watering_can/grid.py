"""A skin over rings of points, with normals taken from the points themselves."""

from __future__ import annotations

from collections.abc import Callable

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.surface import Surface


def skin(rings: list[list[Vector]], outward: Callable[[Vector], Vector]) -> Surface:
	"""Joins closed rings of equal length.

	outward says roughly which way is out at a point. The normals of a grid all turn the same way, so the
	whole skin takes the side that most of its points agree on, and a face that outward cannot judge,
	such as one square to it, keeps the side of its neighbours.
	"""
	count = len(rings[0])
	grid = []
	for level, ring in enumerate(rings):
		below, above = rings[max(level - 1, 0)], rings[min(level + 1, len(rings) - 1)]
		grid.append(
			[
				(ring[(index + 1) % count] - ring[index - 1]).cross(above[index] - below[index]).normalized()
				for index in range(count)
			]
		)
	agreement = sum(
		normal.dot(outward(point).normalized())
		for ring, normals in zip(rings, grid)
		for point, normal in zip(ring, normals)
	)
	side = 1.0 if agreement > 0 else -1.0
	surface = Surface()
	indices = [
		[surface.vertex(point, normal * side) for point, normal in zip(ring, normals)]
		for ring, normals in zip(rings, grid)
	]
	for first, second in zip(indices, indices[1:]):
		surface.bridge(first, second)
	return surface
