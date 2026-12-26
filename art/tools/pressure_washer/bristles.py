"""The skirt of the patio head: short black bristles in a dense ring, uneven by a hair at their ends."""

from __future__ import annotations

from math import cos, pi, sin, tau

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import BRISTLES, HEAD


class Bristles:
	"""Thin tapered rods with rounded feet in staggered rows, their lengths and leans from a fixed series."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		surface = Surface()
		x, y = HEAD.middle
		index = 0
		for row, radius in enumerate(BRISTLES.rows):
			count = round(tau * radius / BRISTLES.pitch)
			for step in range(count):
				angle = tau * (step + row / len(BRISTLES.rows)) / count
				outward = Vector((cos(angle), sin(angle), 0.0))
				foot = Vector((x, y, 0.0)) + outward * radius
				self._rod(surface, foot, outward, self._series(index, 0), self._series(index, 1))
				index += 1
		self.geometry.add("head-bristles", surface, Finish.TURNED_BLACK)

	def _series(self, index: int, salt: int) -> float:
		"""A number from 0 to 1 that is the same at every render."""
		return ((index + 1) * BRISTLES.series + salt * BRISTLES.series**2) % 1.0

	def _rod(self, surface: Surface, foot: Vector, outward: Vector, short: float, splay: float) -> None:
		"""One bristle from under the bell to just over the floor, its tip flared out a little."""
		top = foot + Vector((0.0, 0.0, HEAD.skirt))
		flare = BRISTLES.flare * (BRISTLES.flare_least + splay)
		tip = foot + Vector((0.0, 0.0, short * BRISTLES.uneven)) + outward * flare
		along = (tip - top).normalized()
		side = along.orthogonal().normalized()
		other = along.cross(side)
		sides = BRISTLES.sides
		rings = []
		for position, radius, rise in (
			(top, BRISTLES.root, 0.0),
			(tip - along * BRISTLES.tip, BRISTLES.tip, 0.0),
			(tip - along * (BRISTLES.tip * (1 - sin(pi / 4))), BRISTLES.tip * cos(pi / 4), sin(pi / 4)),
		):
			ring = []
			for turn in range(sides):
				way = side * cos(tau * turn / sides) + other * sin(tau * turn / sides)
				ring.append(surface.vertex(position + way * radius, (way * (1 - rise) + along * rise).normalized()))
			rings.append(ring)
		rings.append([surface.vertex(tip, along)])
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
