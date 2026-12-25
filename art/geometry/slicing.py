"""Cutting of faces into strips, so that they can follow a curve."""

from __future__ import annotations

from collections.abc import Sequence
from math import ceil, floor

import bpy  # noqa: I001  (must load before bmesh)
import bmesh
from mathutils import Vector

from .constants import SLICING


class Slicer:
	"""Welds faces and cuts them at every offset plus a multiple of a step along one axis."""

	def cut(
		self,
		points: Sequence,
		faces: list[list[int]],
		*,
		step: float,
		offset: float = 0.0,
		axis: int = 0,
	) -> tuple[list[tuple[float, float, float]], list[list[int]]]:
		"""The points and faces after cutting. axis is 0 for x, 1 for y and 2 for z."""
		editable = bmesh.new()
		vertices = [editable.verts.new(point) for point in points]
		for face in faces:
			corners = [vertices[index] for index in face]
			if editable.faces.get(corners) is None:
				editable.faces.new(corners)
		# Faces built apart repeat the vertices along their seams, and the cuts need them shared.
		self._weld(editable)

		normal = Vector((0.0, 0.0, 0.0))
		normal[axis] = 1.0
		low = min(vertex.co[axis] for vertex in editable.verts)
		high = max(vertex.co[axis] for vertex in editable.verts)
		# A cut along either end would only split off slivers.
		first = floor((low - offset) / step + SLICING.margin) + 1
		for strip in range(first, ceil((high - offset) / step - SLICING.margin)):
			bmesh.ops.bisect_plane(
				editable,
				geom=list(editable.verts) + list(editable.edges) + list(editable.faces),
				plane_co=normal * (offset + strip * step),
				plane_no=normal,
			)
		# Cuts that run along existing edges leave doubled vertices and empty faces.
		self._weld(editable)
		bmesh.ops.dissolve_degenerate(editable, edges=list(editable.edges), dist=SLICING.merge)
		editable.verts.index_update()
		result = (
			[(vertex.co.x, vertex.co.y, vertex.co.z) for vertex in editable.verts],
			[[vertex.index for vertex in face.verts] for face in editable.faces],
		)
		editable.free()
		return result

	def _weld(self, editable: bmesh.types.BMesh) -> None:
		bmesh.ops.remove_doubles(editable, verts=list(editable.verts), dist=SLICING.merge)
