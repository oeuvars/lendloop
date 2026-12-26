"""Contracts of the geometry builders."""

from __future__ import annotations

from bisect import bisect_right
from collections.abc import Callable
from dataclasses import dataclass
from functools import cached_property
from itertools import accumulate
from math import cos, hypot, pi, sin
from typing import NamedTuple

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from .constants import TESSELLATION
from .surface import Surface

#: A polygon corner: x, y and fillet radius. Zero keeps a hard edge, None marks a point on a smooth curve.
Corner = tuple[float, float, "float | None"]

#: A triangulated flat shape: points as (u, v) and faces as index lists.
Sheet = tuple[list[tuple[float, float]], list[list[int]]]

#: A closed outline as (u, v) points, the last joined to the first.
Loop = list[tuple[float, float]]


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
class Plane:
	"""Lays a sheet flat on the u and v axes of a frame. Heights run along w."""

	frame: Frame

	def point(self, u: float, v: float, w: float) -> Vector:
		return self.frame.point(u, v, w)

	def direction(self, u: float, x: float, y: float, z: float) -> Vector:
		"""A direction given in the sheet's own axes. It is the same at every u."""
		return self.frame.direction(x, y, z)


@dataclass(frozen=True)
class Wrapping:
	"""Bends a sheet around a cylinder whose axis is the frame u axis.

	The sheet's u is arc length around the cylinder, toward increasing angle. Its
	v runs toward the low end of the axis and w points out of the cylinder. Angle
	zero is the frame v axis.
	"""

	frame: Frame
	#: Radius of the cylinder (cm).
	radius: float
	#: Position of v zero along the axis (cm).
	axial: float = 0.0
	#: Angle of u zero (radians).
	angle: float = 0.0

	def point(self, u: float, v: float, w: float) -> Vector:
		theta = self.angle + u / self.radius
		reach = self.radius + w
		return self.frame.point(self.axial - v, reach * cos(theta), reach * sin(theta))

	def direction(self, u: float, x: float, y: float, z: float) -> Vector:
		"""A direction given in the sheet's own axes, at position u."""
		theta = self.angle + u / self.radius
		return self.frame.direction(-y, z * cos(theta) - x * sin(theta), z * sin(theta) + x * cos(theta))

	@property
	def columns(self) -> tuple[float, float]:
		"""Width and offset of the columns that meet the segments of a lathe of this radius."""
		step = 2 * pi * self.radius / TESSELLATION.lathe_segments
		return step, (-self.angle * self.radius) % step


@dataclass(frozen=True)
class Extrusion:
	"""Lays a sheet on the side of a prism: an open path in the frame's u and v, extruded along w.

	The sheet's u is length along the path, its v is the position along the frame
	w axis and its w points out of the side.
	"""

	frame: Frame
	#: The path in the frame's u and v, with its outward normals.
	path: tuple[PathPoint, ...]

	@cached_property
	def stations(self) -> list[float]:
		"""Length along the path at each of its points."""
		steps = (hypot(end.x - start.x, end.y - start.y) for start, end in zip(self.path, self.path[1:]))
		return list(accumulate(steps, initial=0.0))

	def section(self, u: float) -> PathPoint:
		"""Position and normal of the path at length u."""
		index = max(0, min(bisect_right(self.stations, u) - 1, len(self.path) - 2))
		start, end = self.path[index], self.path[index + 1]
		length = self.stations[index + 1] - self.stations[index]
		share = 0.0 if length == 0 else (u - self.stations[index]) / length
		nx = start.nx + (end.nx - start.nx) * share
		ny = start.ny + (end.ny - start.ny) * share
		size = hypot(nx, ny)
		return PathPoint(
			start.x + (end.x - start.x) * share, start.y + (end.y - start.y) * share, nx / size, ny / size
		)

	def point(self, u: float, v: float, w: float) -> Vector:
		at = self.section(u)
		return self.frame.point(at.x + at.nx * w, at.y + at.ny * w, v)

	def direction(self, u: float, x: float, y: float, z: float) -> Vector:
		"""A direction given in the sheet's own axes, at position u."""
		at = self.section(u)
		return self.frame.direction(-at.ny * x + at.nx * z, at.nx * x + at.ny * z, y)


@dataclass(frozen=True)
class Bore:
	"""The shape of one hole of a perforated sheet."""

	#: Radius of the hole (cm).
	radius: float
	#: Width and depth of the 45 degree chamfer at the rim (cm).
	chamfer: float
	#: Depth of the floor below the sheet (cm). Larger than the chamfer.
	depth: float


@dataclass(frozen=True)
class Perforated:
	"""A perforated sheet. The floors and the deeper walls of its holes are apart to take a dark finish."""

	sheet: Surface
	floors: Surface


@dataclass(frozen=True)
class Engraved:
	"""Text cut into a sheet: the outlines to leave open in it and the surface that closes them."""

	loops: list[Loop]
	cut: Surface


@dataclass(frozen=True)
class Grip:
	"""The grip lines cut into a slider. They are narrow along its travel."""

	#: Number of lines.
	count: int
	#: Distance between lines (cm).
	pitch: float
	#: Size of a line in the slider's u and v (cm).
	line: tuple[float, float]
	#: Depth of a line (cm).
	depth: float


@dataclass(frozen=True)
class Pocket:
	"""A recess cut into one face of a slab."""

	#: Outline of the recess in the slab's x and y.
	outline: list[PathPoint]
	#: Depth below the face (cm).
	depth: float
	#: Radius of the rounded lip (cm).
	lip: float


@dataclass(frozen=True)
class Section:
	"""One closed outline of a loft, laid on the u and v axes of its frame."""

	frame: Frame
	#: The outline in the frame's u and v, with its outward normals.
	outline: list[PathPoint]


#: A distance or distances, which broadcast against each other.
Distance = float | np.ndarray

#: A signed distance over (u, v), negative inside.
PlanarField = Callable[[np.ndarray, np.ndarray], np.ndarray]

#: A signed distance over (x, y, z), negative inside.
Field = Callable[[np.ndarray, np.ndarray, np.ndarray], np.ndarray]

#: Opposite corners of a box round a solid.
Bounds = tuple[tuple[float, float, float], tuple[float, float, float]]


class Run(NamedTuple):
	"""A straight run of an outline, between two of its fillets."""

	#: Where the run starts, as (u, v).
	start: tuple[float, float]
	#: Where it ends.
	end: tuple[float, float]
	#: 1 where the inside of the outline lies to the left of the run, -1 where it lies to the right.
	inward: float


class Arc(NamedTuple):
	"""A fillet of an outline."""

	#: Middle of the circle, as (u, v).
	center: tuple[float, float]
	#: Radius of the circle.
	radius: float
	#: From the middle to where the arc starts.
	first: tuple[float, float]
	#: From the middle to where it ends.
	last: tuple[float, float]
	#: 1 where the arc turns toward increasing angle, -1 the other way.
	turn: float
	#: Whether the outline bulges out here. The inside of the circle is then the inside of the outline.
	convex: bool


class Station(NamedTuple):
	"""A point of a line through space."""

	point: Vector
	#: Unit direction of travel.
	heading: Vector
	#: Length of the line up to here.
	reach: float


@dataclass(frozen=True)
class Half:
	"""A meshed solid on one side of a plane, open along it."""

	surface: Surface
	#: Vertex indices round each open edge.
	rims: list[list[int]]
	#: The axis the plane lies across, 0 for x, 1 for y and 2 for z.
	axis: int
	#: -1 for the half below the plane and 1 for the half above it.
	side: float


@dataclass(frozen=True)
class Parted:
	"""The two halves of a moulding and the floor of the part line between them."""

	near: Surface
	far: Surface
	core: Surface


@dataclass(frozen=True)
class SeamLip:
	"""The shape of a seam along any line and how that line is found. Lengths are cm of the model."""

	#: Width of the seam.
	gap: float
	#: Radius with which the skin rolls into it.
	edge: float
	#: Depth of its walls.
	depth: float
	#: Segments of the roll.
	segments: int = 3
	#: Steps that move a point of the line onto the surface and the line.
	steps: int = 4
	#: Step of the central differences.
	probe: float = 0.0015
	#: Longest move of one step.
	reach: float = 0.05
	#: Distance from the line under which a vertex counts as on it.
	snap: float = 1e-5
	#: Distance from the level of the holes under which a whole rim counts as that of a hole.
	on_rim: float = 0.004
	#: Least squared length that is divided by.
	flattest: float = 1e-12
