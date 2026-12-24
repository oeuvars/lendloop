"""Contracts of the geometry builders."""

from __future__ import annotations

from dataclasses import dataclass
from typing import NamedTuple

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

#: A polygon corner: x, y and fillet radius. Zero keeps a hard edge, None marks a point on a smooth curve.
Corner = tuple[float, float, "float | None"]


class PathPoint(NamedTuple):
	"""A point of a 2D path with its outward normal."""

	x: float
	y: float
	nx: float
	ny: float


@dataclass(frozen=True)
class Frame:
	"""A local coordinate system. The axes do not need to be right handed."""

	origin: Vector
	u: Vector
	v: Vector
	w: Vector

	def point(self, x: float, y: float, z: float) -> Vector:
		return self.origin + self.u * x + self.v * y + self.w * z

	def direction(self, x: float, y: float, z: float) -> Vector:
		return (self.u * x + self.v * y + self.w * z).normalized()


@dataclass(frozen=True)
class Pocket:
	"""A recess cut into one face of a slab."""

	#: Outline of the recess in the slab's x and y.
	outline: list[PathPoint]
	#: Depth below the face (cm).
	depth: float
	#: Radius of the rounded lip (cm).
	lip: float = 0.03


@dataclass(frozen=True)
class Section:
	"""One rounded rectangle cross section of a loft."""

	#: Distance along the loft axis.
	s: float
	#: Half width along the frame u axis.
	half_u: float
	#: Half width along the frame v axis.
	half_v: float
	#: Corner radius.
	radius: float
	#: Offset of the section centre along the frame u axis.
	shift: float = 0.0
