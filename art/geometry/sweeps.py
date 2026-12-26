"""Smooth lines through points and round sections swept along them."""

from __future__ import annotations

from collections.abc import Callable
from math import ceil, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from .constants import SWEEP
from .surface import Surface
from .types import Station


class Sweeps:
	"""Draws splines and sweeps circles along them."""

	def line(self, points: list[Vector], *, headings: tuple[Vector, Vector], spacing: float) -> list[Station]:
		"""A cubic spline through the points that leaves the first and reaches the last in the headings.

		It is parametrised by chord length and sampled evenly along its own length.
		"""
		knots = np.array(points, dtype=np.float64)
		chords = np.linalg.norm(np.diff(knots, axis=0), axis=1)
		slopes = self._slopes(knots, chords, headings)

		share = np.linspace(0.0, 1.0, SWEEP.samples)[:, None]
		dense, tangents = [], []
		for index, chord in enumerate(chords):
			start, end = knots[index], knots[index + 1]
			leave, arrive = slopes[index] * chord, slopes[index + 1] * chord
			# Hermite form of one span, with its derivative.
			dense.append(
				(2 * share**3 - 3 * share**2 + 1) * start
				+ (share**3 - 2 * share**2 + share) * leave
				+ (3 * share**2 - 2 * share**3) * end
				+ (share**3 - share**2) * arrive
			)
			tangents.append(
				6 * (share**2 - share) * (start - end)
				+ (3 * share**2 - 4 * share + 1) * leave
				+ (3 * share**2 - 2 * share) * arrive
			)
		# The end of one span is the start of the next.
		path = np.concatenate([dense[0], *(span[1:] for span in dense[1:])])
		ways = np.concatenate([tangents[0], *(span[1:] for span in tangents[1:])])
		lengths = np.concatenate([[0.0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])

		stations = []
		for reach in np.linspace(0.0, lengths[-1], ceil(lengths[-1] / spacing) + 1):
			position = Vector([float(np.interp(reach, lengths, path[:, k])) for k in range(3)])
			heading = Vector([float(np.interp(reach, lengths, ways[:, k])) for k in range(3)]).normalized()
			stations.append(Station(position, heading, float(reach)))
		return stations

	def round(
		self,
		stations: list[Station],
		radius: float | Callable[[float], float],
		*,
		segments: int = SWEEP.segments,
	) -> Surface:
		"""A circle swept along a line with closed ends. radius may be a function of the length so far."""
		radius_at = radius if callable(radius) else (lambda _reach: radius)
		turns = [(cos(2 * pi * step / segments), sin(2 * pi * step / segments)) for step in range(segments)]
		surface = Surface()
		rings = []
		tangent = stations[0].heading
		side = tangent.orthogonal().normalized()
		for station in stations:
			# Carried along without twisting, so the faces of the sweep stay straight.
			side = tangent.rotation_difference(station.heading) @ side
			tangent = station.heading
			other = tangent.cross(side)
			reach = radius_at(station.reach)
			change = radius_at(station.reach + SWEEP.probe) - radius_at(station.reach - SWEEP.probe)
			slope = change / (2 * SWEEP.probe)
			ring = []
			for across, up in turns:
				outward = side * across + other * up
				normal = (outward - tangent * slope).normalized()
				ring.append(surface.vertex(station.point + outward * reach, normal))
			rings.append(ring)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		for ring, facing in ((rings[0], -stations[0].heading), (rings[-1], stations[-1].heading)):
			surface.face([surface.vertex(surface.vertices[index], facing) for index in ring])
		return surface

	def _slopes(self, knots: np.ndarray, chords: np.ndarray, headings: tuple[Vector, Vector]) -> np.ndarray:
		"""The derivative at every point that keeps the curvature continuous."""
		count = len(knots)
		matrix = np.zeros((count, count))
		right = np.zeros((count, 3))
		matrix[0, 0] = matrix[-1, -1] = 1.0
		right[0] = headings[0].normalized()
		right[-1] = headings[1].normalized()
		for index in range(1, count - 1):
			before, after = chords[index - 1], chords[index]
			matrix[index, index - 1 : index + 2] = (after, 2 * (before + after), before)
			right[index] = 3 * (
				after / before * (knots[index] - knots[index - 1])
				+ before / after * (knots[index + 1] - knots[index])
			)
		return np.linalg.solve(matrix, right)
