"""The shape of the body as a function, which the parts that sit on it ask."""

from __future__ import annotations

from functools import cached_property
from math import atan2, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import BODY, SHELL


class Shell:
	"""An oval in plan that changes its size with the height."""

	def half(self, z: float) -> tuple[float, float]:
		"""Half the length and width at a height."""
		share = min(max(z / SHELL.height, 0.0), 1.0)
		swell = SHELL.swell * sin(pi * share) * (1.0 - share / 3.0)
		return tuple(foot + (top - foot) * share + swell for foot, top in zip(SHELL.foot, SHELL.top))

	def outline(self, z: float, inset: float, angle: float) -> Vector:
		"""The point of the outline at a height that lies from the middle of the opening in a direction.

		All rings of the body and the lid are counted from there, so that their points meet.
		"""
		a, b = (half - inset for half in self.half(z))
		return self._reached(angle, lambda x, y: abs(x / a) ** SHELL.squareness + abs(y / b) ** SHELL.squareness, z)

	def opening(self, z: float, angle: float) -> Vector:
		"""The point of the edge of the opening in a direction from its middle."""
		(x0, y0), (a, b) = BODY.opening, BODY.opening_half
		power = BODY.opening_squareness
		return self._reached(angle, lambda x, y: abs((x - x0) / a) ** power + abs((y - y0) / b) ** power, z)

	def lid(self, angle: float, share: float, *, drop: float = 0.0) -> Vector:
		"""The point of the domed lid that lies share of the way from the shoulder in to the opening, in a
		direction from the middle of the opening. It rises most where the lid is widest. drop lowers it.
		"""
		outer = self.outline(SHELL.height, BODY.shoulder, angle)
		inner = self.opening(SHELL.height, angle)
		rise = 4.0 * share * (1.0 - share)
		height = BODY.crown * rise * ((outer - inner).length / self._widest) ** 2 - drop
		return outer.lerp(inner, share) + Vector((0.0, 0.0, height))

	def lid_under(self, x: float, y: float) -> Vector:
		"""The point of the lid at a place seen from above."""
		x0, y0 = BODY.opening
		angle = atan2(y - y0, x - x0)
		outer = self.outline(SHELL.height, BODY.shoulder, angle)
		inner = self.opening(SHELL.height, angle)
		share = (Vector((x, y, SHELL.height)) - outer).length / (inner - outer).length
		return self.lid(angle, share)

	def lid_normal(self, x: float, y: float) -> Vector:
		"""The normal of the lid at a place seen from above."""
		step = 1e-2
		along = self.lid_under(x + step, y) - self.lid_under(x - step, y)
		across = self.lid_under(x, y + step) - self.lid_under(x, y - step)
		return along.cross(across).normalized()

	@cached_property
	def _widest(self) -> float:
		"""Width of the lid where it is widest, from the shoulder to the opening."""
		angles = (2 * pi * step / BODY.around for step in range(BODY.around))
		return max(
			(self.outline(SHELL.height, BODY.shoulder, angle) - self.opening(SHELL.height, angle)).length
			for angle in angles
		)

	def surface(self, x: float, z: float, side: float) -> float:
		"""The Y of the wall at a place along X, on the side of the sign."""
		a, b = self.half(z)
		return side * b * max(1.0 - abs(x / a) ** SHELL.squareness, 0.0) ** (1.0 / SHELL.squareness)

	def outside(self, point: Vector) -> bool:
		a, b = self.half(point.z)
		return abs(point.x / a) ** SHELL.squareness + abs(point.y / b) ** SHELL.squareness > 1.0

	def normal(self, point: Vector) -> Vector:
		"""The outward normal of the wall at a point of it."""
		step = 1e-4
		slopes = []
		for axis in (Vector((step, 0.0, 0.0)), Vector((0.0, step, 0.0)), Vector((0.0, 0.0, step))):
			slopes.append(self._level(point + axis) - self._level(point - axis))
		return Vector(slopes).normalized()

	def _level(self, point: Vector) -> float:
		a, b = self.half(point.z)
		return abs(point.x / a) ** SHELL.squareness + abs(point.y / b) ** SHELL.squareness

	def _reached(self, angle: float, level, z: float) -> Vector:
		"""Where a ray from the middle of the opening leaves the outline on which level is 1."""
		x0, y0 = BODY.opening
		low, high = 0.0, 12.0
		for _ in range(36):
			middle = (low + high) / 2
			inside = level(x0 + middle * cos(angle), y0 + middle * sin(angle)) < 1.0
			low, high = (middle, high) if inside else (low, middle)
		return Vector((x0 + low * cos(angle), y0 + low * sin(angle), z))
