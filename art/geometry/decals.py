"""Printed shapes that lettering does not cover, and printing on a curved strip."""

from __future__ import annotations

from math import ceil, cos, floor, radians, sin
from typing import Callable

import bpy  # noqa: I001  (must load before bmesh)
import bmesh
from mathutils import Vector

from .constants import TESSELLATION
from .surface import Surface
from .types import Frame


class Decals:
	"""Lays out polygons and arcs on a plane, and drapes a flat sheet over a strip."""

	def polygon(self, corners: list[tuple[float, float]], *, frame: Frame) -> Surface:
		"""A filled shape. Corners are (x, y) in the frame and w faces the viewer."""
		surface = Surface()
		normal = frame.direction(0.0, 0.0, 1.0)
		surface.face([surface.vertex(frame.point(x, y, TESSELLATION.print_lift), normal) for x, y in corners])
		return surface

	def arc(self, *, frame: Frame, radius: float, width: float, start_deg: float, end_deg: float) -> Surface:
		"""A circular stroke around the frame origin."""
		surface = Surface()
		normal = frame.direction(0.0, 0.0, 1.0)
		steps = max(2, ceil(radius * radians(abs(end_deg - start_deg)) / TESSELLATION.print_step))
		rings: list[list[int]] = []
		for step in range(steps + 1):
			angle = radians(start_deg + (end_deg - start_deg) * step / steps)
			rings.append(
				[
					surface.vertex(
						frame.point(reach * cos(angle), reach * sin(angle), TESSELLATION.print_lift), normal
					)
					for reach in (radius - width / 2, radius + width / 2)
				]
			)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second, closed=False)
		return surface

	def draped(
		self,
		sheet: Surface,
		*,
		height: Callable[[float], float],
		slope: Callable[[float], float],
	) -> Surface:
		"""Bends a sheet lying in the XY plane over a strip that runs along X.

		height and slope give the strip surface and its derivative at a given y.
		The sheet keeps its own lift above that surface.
		"""
		points, faces = self._sliced(sheet)
		surface = Surface()
		for x, y, z in points:
			surface.vertex(Vector((x, y, height(y) + z)), Vector((0.0, -slope(y), 1.0)).normalized())
		for face in faces:
			surface.face(face)
		return surface

	def _sliced(self, sheet: Surface) -> tuple[list[tuple[float, float, float]], list[list[int]]]:
		"""Cuts a sheet into narrow rows so it can follow the curve."""
		step = TESSELLATION.print_step
		editable = bmesh.new()
		vertices = [editable.verts.new(position) for position in sheet.vertices]
		for face in sheet.faces:
			corners = [vertices[index] for index in face]
			if editable.faces.get(corners) is None:
				editable.faces.new(corners)
		low = min(position.y for position in sheet.vertices)
		high = max(position.y for position in sheet.vertices)
		for row in range(floor(low / step) + 1, floor(high / step) + 1):
			bmesh.ops.bisect_plane(
				editable,
				geom=list(editable.verts) + list(editable.edges) + list(editable.faces),
				plane_co=(0.0, row * step, 0.0),
				plane_no=(0.0, 1.0, 0.0),
			)
		editable.verts.index_update()
		result = (
			[(vertex.co.x, vertex.co.y, vertex.co.z) for vertex in editable.verts],
			[[vertex.index for vertex in face.verts] for face in editable.faces],
		)
		editable.free()
		return result
