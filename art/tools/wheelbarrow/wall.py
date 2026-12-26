"""The curved surface of a side wall, as something to lay print on."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .shape import TrayShape


class SideWall:
	"""One skin of one side of the tray.

	Sheets.placed takes it like a plane. The sheet's u is the height and its v the position
	along X, so that cutting the sheet along u lets it follow the swell of the wall.
	"""

	def __init__(self, shape: TrayShape, *, sign: float, inner: bool) -> None:
		self._shape = shape
		self._sign = sign
		self._inner = inner

	def point(self, u: float, v: float, w: float) -> Vector:
		reach = self._shape.reach("flank", u, inner=self._inner)
		return Vector((v, self._sign * reach, u)) + self.direction(u, 0.0, 0.0, 1.0) * w

	def direction(self, u: float, x: float, y: float, z: float) -> Vector:
		"""The normal of the skin at a height, which is all that a sheet asks for."""
		outward = Vector((0.0, self._sign, -self._shape.slope("flank", u, inner=self._inner))).normalized()
		return -outward if self._inner else outward
