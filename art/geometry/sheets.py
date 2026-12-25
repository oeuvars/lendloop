"""Flat shapes with holes, triangulated, cut into columns and laid onto a plane or a cylinder."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

from .constants import TOLERANCE
from .slicing import Slicer
from .surface import Surface
from .types import Extrusion, Plane, Sheet, Wrapping


class Sheets:
	"""Builds and places sheets given in (u, v)."""

	def __init__(self, slicer: Slicer) -> None:
		self.slicer = slicer

	def triangulated(
		self, outline: list[tuple[float, float]], holes: list[list[tuple[float, float]]]
	) -> Sheet:
		"""Fills the area inside the outline and outside every hole. Loops must not cross."""
		corners: list[Vector] = []
		edges: list[tuple[int, int]] = []
		loops = [outline, *holes]
		for loop in loops:
			first = len(corners)
			corners.extend(Vector(point) for point in loop)
			edges.extend((first + index, first + (index + 1) % len(loop)) for index in range(len(loop)))
		points, _, triangles, _, _, _ = delaunay_2d_cdt(corners, edges, [], 0, TOLERANCE.coincident)
		segments = [(corners[start], corners[end]) for start, end in edges]
		kept = []
		for triangle in triangles:
			a, b, c = (points[index] for index in triangle)
			if abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) < TOLERANCE.area:
				continue
			if self._enclosed((a + b + c) / 3.0, segments):
				kept.append(list(triangle))
		return ([(point.x, point.y) for point in points], kept)

	def sliced(self, sheet: Sheet, *, step: float, offset: float = 0.0) -> Sheet:
		"""Cuts a sheet at every offset plus a multiple of step along u."""
		points, faces = sheet
		cut, pieces = self.slicer.cut([(u, v, 0.0) for u, v in points], faces, step=step, offset=offset)
		return ([(u, v) for u, v, _ in cut], pieces)

	def placed(self, sheet: Sheet, onto: Plane | Wrapping | Extrusion, *, height: float = 0.0) -> Surface:
		"""Moves a sheet into space, height above what it is laid on, with exact normals."""
		points, faces = sheet
		surface = Surface()
		for u, v in points:
			surface.vertex(onto.point(u, v, height), onto.direction(u, 0.0, 0.0, 1.0))
		for face in faces:
			surface.face(face)
		return surface

	def wrapped(self, sheet: Sheet, onto: Wrapping) -> Surface:
		"""A sheet bent around a cylinder in columns that match the facets of a lathe."""
		step, offset = onto.columns
		return self.placed(self.sliced(sheet, step=step, offset=offset), onto)

	def _enclosed(self, point: Vector, segments: list[tuple[Vector, Vector]]) -> bool:
		"""Even and odd rule over all loops."""
		inside = False
		for start, end in segments:
			if (start.y > point.y) == (end.y > point.y):
				continue
			if point.x < start.x + (point.y - start.y) / (end.y - start.y) * (end.x - start.x):
				inside = not inside
		return inside
