"""Surfaces of revolution, plain, fluted and knurled."""

from __future__ import annotations

from math import cos, pi, sin
from typing import Callable

from .constants import KNURL, TESSELLATION, TOLERANCE
from .surface import Surface
from .types import Frame, PathPoint


class Lathes:
	"""Revolves a profile about the frame u axis.

	A profile point holds the axial position in x and the radius in y.
	"""

	def build(
		self,
		frame: Frame,
		profile: list[PathPoint],
		*,
		segments: int = TESSELLATION.lathe_segments,
	) -> Surface:
		surface = Surface()
		rings: list[list[int]] = []
		for point in profile:
			if point.y < TOLERANCE.point:
				axial = 1.0 if point.nx >= 0 else -1.0
				rings.append([surface.vertex(frame.point(point.x, 0.0, 0.0), frame.direction(axial, 0.0, 0.0))])
				continue
			ring = []
			for step in range(segments):
				angle = 2 * pi * step / segments
				ring.append(
					surface.vertex(
						frame.point(point.x, point.y * cos(angle), point.y * sin(angle)),
						frame.direction(point.nx, point.ny * cos(angle), point.ny * sin(angle)),
					)
				)
			rings.append(ring)

		for index in range(len(profile) - 1):
			first, second = profile[index], profile[index + 1]
			if abs(first.x - second.x) < TOLERANCE.coincident and abs(first.y - second.y) < TOLERANCE.coincident:
				continue
			surface.bridge(rings[index], rings[index + 1])
		return surface

	def shaped(
		self,
		frame: Frame,
		outline: list[tuple[float, float]],
		radius_at: Callable[[float, float, int], float],
		*,
		segments: int,
		closed: bool = False,
	) -> Surface:
		"""Revolves (axial, radius) pairs, letting radius_at change the radius around the axis.

		radius_at receives the axial position, the profile radius and the index
		of the angular step. The mesh is closed and creased.
		"""
		points: list[tuple[float, float]] = []
		for x, r in outline:
			if not points or abs(points[-1][0] - x) > TOLERANCE.point or abs(points[-1][1] - r) > TOLERANCE.point:
				points.append((x, r))
		if closed and len(points) > 1:
			if abs(points[0][0] - points[-1][0]) < TOLERANCE.point and abs(points[0][1] - points[-1][1]) < TOLERANCE.point:
				points.pop()

		surface = Surface(crease_deg=TESSELLATION.crease_deg)
		rings: list[list[int]] = []
		for x, r in points:
			if r < TOLERANCE.point:
				rings.append([surface.vertex(frame.point(x, 0.0, 0.0))])
				continue
			ring = []
			for turn in range(segments):
				angle = 2 * pi * turn / segments
				radius = radius_at(x, r, turn)
				ring.append(surface.vertex(frame.point(x, radius * cos(angle), radius * sin(angle))))
			rings.append(ring)
		for index in range(len(rings) if closed else len(rings) - 1):
			surface.bridge(rings[index], rings[(index + 1) % len(rings)])
		return surface

	def knurl(
		self,
		frame: Frame,
		*,
		span: tuple[float, float],
		radius: float,
		inner: float,
		teeth: int,
		depth: float,
	) -> Surface:
		"""A ring with straight teeth parallel to the axis and chamfered ends."""
		start, end = span
		outline = [
			(start, inner),
			(start, radius - depth * KNURL.end_chamfer),
			(start + depth, radius),
			(end - depth, radius),
			(end, radius - depth * KNURL.end_chamfer),
			(end, inner),
		]
		# Flat root, rising flank, flat crest, falling flank.
		heights = (0.0, 0.0, 1.0, 1.0, 1.0, 0.0)

		def radius_at(_x: float, r: float, turn: int) -> float:
			if r < radius - TOLERANCE.point:
				return r
			return r - depth * (1.0 - heights[turn % len(heights)])

		return self.shaped(frame, outline, radius_at, segments=teeth * len(heights), closed=True)
