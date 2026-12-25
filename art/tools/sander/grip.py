"""The top of the body, with the palm knob growing out of it."""

from __future__ import annotations

from math import cos, pi, sin, sqrt

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree

from geometry.surface import Surface

from .constants import BODY, GRIP


class Grip:
	"""One continuous skin over the flat of the top.

	The knob is a full dome, and a ball rolled round its foot joins it to the flat,
	so that the fillet has the same radius all the way round.
	"""

	def top(self) -> Surface:
		"""The top face inside the rounded edge of the body."""
		half_length = BODY.length / 2 - BODY.top_edge
		half_width = BODY.width / 2 - BODY.top_edge
		corner = BODY.corner - BODY.top_edge
		columns, rows = GRIP.grid
		dome = self._dome()
		surface = Surface()
		rings = []
		for row in range(rows + 1):
			# Rows crowd toward the long edges, where the outline turns fastest.
			y = -half_width * cos(pi * row / rows)
			past = max(0.0, abs(y) - (half_width - corner))
			reach = half_length - corner + sqrt(max(0.0, corner**2 - past**2))
			ring = []
			for column in range(columns + 1):
				x = -reach + 2 * reach * column / columns
				height, normal = self._skin(dome, x, y)
				ring.append(surface.vertex(Vector((x, y, BODY.top + height)), normal))
			rings.append(ring)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second, closed=False)
		return surface

	def _length_share(self, x: float) -> float:
		"""Place along the knob, from -1 at its front to 1 at its rear."""
		return (x - GRIP.center_x) / (GRIP.length / 2)

	def _profile(self, share: float) -> float:
		"""Height of the ridge. The side view is one convex curve, highest toward the front."""
		skew = GRIP.skew
		turned = (sqrt(1 + 4 * skew * (skew + share)) - 1) / (2 * skew)
		return GRIP.height * max(0.0, 1 - abs(turned) ** GRIP.profile_power) ** (1 / GRIP.profile_power)

	def _half_width(self, share: float) -> float:
		"""Half width in plan, a rounded oblong."""
		return GRIP.width / 2 * max(0.0, 1 - abs(share) ** GRIP.plan_power) ** (1 / GRIP.plan_power)

	def _height(self, x: float, y: float) -> float:
		"""Height of the plain dome, whose cross section is half an ellipse."""
		share = self._length_share(x)
		if abs(share) >= 1:
			return 0.0
		half = self._half_width(share)
		if abs(y) >= half:
			return 0.0
		return self._profile(share) * sqrt(1 - (y / half) ** 2)

	def _dome(self) -> BVHTree:
		"""A fine mesh of the dome, to measure distances from."""
		along, around = GRIP.dome_grid
		vertices = []
		for step in range(along + 1):
			# Crowds the sections toward both ends, where the dome turns down.
			share = -cos(pi * step / along)
			half, height = self._half_width(share), self._profile(share)
			x = GRIP.center_x + share * GRIP.length / 2
			for side in range(around + 1):
				angle = -GRIP.dome_tuck + (pi + 2 * GRIP.dome_tuck) * side / around
				vertices.append((x, half * cos(angle), height * sin(angle)))
		polygons = []
		for step in range(along):
			for side in range(around):
				first = step * (around + 1) + side
				second = first + around + 1
				polygons.append((first, second, second + 1, first + 1))
		return BVHTree.FromPolygons(vertices, polygons)

	def _skin(self, dome: BVHTree, x: float, y: float) -> tuple[float, Vector]:
		"""Height and normal of the finished skin above the flat of the top."""
		radius = GRIP.fillet
		height = self._height(x, y)
		if height >= radius:
			step = GRIP.normal_step
			along = (self._height(x + step, y) - self._height(x - step, y)) / (2 * step)
			across = (self._height(x, y + step) - self._height(x, y - step)) / (2 * step)
			return height, Vector((-along, -across, 1.0)).normalized()

		def reach(level: float) -> tuple[float, float, Vector]:
			"""How deep a ball resting at a point sinks into the flat and into the dome."""
			point = Vector((x, y, level))
			nearest = dome.find_nearest(point)[0]
			away = point - nearest
			distance = away.length
			if level < self._height(x, y):
				distance, away = -distance, -away
			return max(radius - level, 0.0), max(radius - distance, 0.0), away.normalized()

		low, high = height, radius
		for _step in range(GRIP.bisections):
			level = (low + high) / 2
			flat, round_part, _away = reach(level)
			if sqrt(flat**2 + round_part**2) > radius:
				low = level
			else:
				high = level
		level = (low + high) / 2
		flat, round_part, away = reach(level)
		if round_part == 0.0:
			return 0.0, Vector((0.0, 0.0, 1.0))
		return level, (Vector((0.0, 0.0, flat)) + away * round_part).normalized()
