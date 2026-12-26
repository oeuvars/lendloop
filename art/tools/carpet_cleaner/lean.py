"""The turn of the upright part: its own (a, h) measures and where they stand in the world."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry.types import Bounds, Field, Frame

from .constants import LEAN


class Lean:
	"""Turns (a, y, h) of the leaning part into (x, y, z) and fields written in the first into fields of the second."""

	def __init__(self) -> None:
		self._cosine, self._sine = cos(radians(LEAN.angle_deg)), sin(radians(LEAN.angle_deg))

	def point(self, a: float, y: float, h: float) -> Vector:
		x, z = self.flank(a, h)
		return Vector((x, y, z))

	def flank(self, a: float, h: float) -> tuple[float, float]:
		"""The (x, z) of a place (a, h)."""
		x, z = LEAN.pivot
		return x + a * self._cosine + h * self._sine, z - a * self._sine + h * self._cosine

	def direction(self, a: float, y: float, h: float) -> Vector:
		return Vector(
			(a * self._cosine + h * self._sine, y, h * self._cosine - a * self._sine)
		).normalized()

	def frame(self, a: float, y: float, h: float) -> Frame:
		"""A frame at a place with u along a, v along h and w along Y."""
		along, up = self.direction(1.0, 0.0, 0.0), self.direction(0.0, 0.0, 1.0)
		return Frame(self.point(a, y, h), along, up, self.direction(0.0, 1.0, 0.0))

	def field(self, local: Field) -> Field:
		"""A field given in (a, y, h) as a field in (x, y, z)."""
		pivot_x, pivot_z = LEAN.pivot
		cosine, sine = self._cosine, self._sine

		def world(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			across, up = x - pivot_x, z - pivot_z
			return local(across * cosine - up * sine, y, across * sine + up * cosine)

		return world

	def bounds(self, outline: tuple[tuple[float, ...], ...], half_width: float, *, room: float) -> Bounds:
		"""The world box round a leaning outline that reaches half_width to either side."""
		a_values = [corner[0] for corner in outline]
		h_values = [corner[1] for corner in outline]
		places = [self.flank(a, h) for a in (min(a_values), max(a_values)) for h in (min(h_values), max(h_values))]
		return (
			(min(x for x, _ in places) - room, -half_width - room, min(z for _, z in places) - room),
			(max(x for x, _ in places) + room, half_width + room, max(z for _, z in places) + room),
		)
