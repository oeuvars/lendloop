"""The litre marks inside the far wall."""

from __future__ import annotations

from dataclasses import dataclass
from math import degrees, pi

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.types import Sheet
from materials.types import Finish

from .axis import Axis
from .constants import LITRES, PAN


@dataclass(frozen=True)
class Inside:
	"""Lays a sheet on the inside of the flared wall, as sheets.placed asks.

	The sheet's u is length round the wall toward the right of one who looks at it from within, and its v is
	the height in the pan.
	"""

	axis: Axis
	#: Where u zero lies round the pan.
	angle: float
	#: Radius at which u is measured.
	radius: float

	def point(self, u: float, v: float, w: float) -> Vector:
		at = self._turned(u)
		return self.axis.point(at, PAN.radius_at(v) - PAN.wall, v) + self._inward(at) * w

	def direction(self, u: float, x: float, y: float, z: float) -> Vector:
		return self._inward(self._turned(u)) * z

	def _turned(self, u: float) -> float:
		return self.angle - degrees(u / self.radius)

	def _inward(self, angle: float) -> Vector:
		return (self.axis.up * PAN.flare - self.axis.radial(angle)).normalized()


class Litres:
	"""A mark for every litre, at the height the flared wall gives it, and the words beside the last."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		full, height = LITRES.full
		self._onto = Inside(axis, LITRES.angle, PAN.radius_at(height) - PAN.wall)

	def build(self) -> None:
		full, height = LITRES.full
		for litres in range(1, full + 1):
			long = litres in (5, full)
			self._mark(f"litre-mark-{litres}", self._height(litres), LITRES.long_mark if long else LITRES.mark[0])
		points, faces = self.geometry.lettering.filled(LITRES.label, cap_height=LITRES.cap_height, align="left")
		start = -LITRES.mark[0] / 2 + LITRES.long_mark + LITRES.gap
		self._print("litre-label", ([(start + right, height + up) for right, up in points], faces))

	def _mark(self, name: str, height: float, length: float) -> None:
		left, half = -LITRES.mark[0] / 2, LITRES.mark[1] / 2
		corners = [
			(left, height - half), (left + length, height - half), (left + length, height + half), (left, height + half)
		]
		self._print(name, (corners, [[0, 1, 2, 3]]))

	def _height(self, litres: int) -> float:
		"""The height up to which that many litres fill the pan, found by halving."""
		full, height = LITRES.full
		wanted = self._volume(height) * litres / full
		low, high = PAN.floor, height
		while high - low > 0.001:
			middle = (low + high) / 2
			low, high = (middle, high) if self._volume(middle) < wanted else (low, middle)
		return high

	def _volume(self, height: float) -> float:
		"""Volume of the cone's slice from the floor to that height."""
		bottom, top = (PAN.radius_at(at) - PAN.wall for at in (PAN.floor, height))
		return pi * (height - PAN.floor) / 3 * (bottom**2 + bottom * top + top**2)

	def _print(self, name: str, sheet: Sheet) -> None:
		sliced = self.geometry.sheets.sliced(sheet, step=TESSELLATION.print_step)
		placed = self.geometry.sheets.placed(sliced, self._onto, height=TESSELLATION.print_lift)
		self.geometry.add(name, placed, Finish.DARK_PRINT)
