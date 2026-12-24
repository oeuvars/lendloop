"""Mesh under construction."""

from __future__ import annotations

from math import radians

import bpy  # noqa: I001  (must load before bmesh)
import bmesh
from mathutils import Vector


class Surface:
	"""Collects vertices, normals and faces, then writes a Blender mesh.

	With no crease angle the stored normals are used as they are, and the winding
	of every face is corrected to agree with them. With a crease angle the
	normals are computed by Blender and edges sharper than the angle stay hard,
	which requires the mesh to be closed.
	"""

	def __init__(self, *, crease_deg: float | None = None) -> None:
		self.crease_deg = crease_deg
		self.vertices: list[Vector] = []
		self.normals: list[Vector] = []
		self.faces: list[list[int]] = []

	def vertex(self, position: Vector, normal: Vector | None = None) -> int:
		self.vertices.append(position.copy())
		self.normals.append(normal.copy() if normal is not None else Vector((0.0, 0.0, 1.0)))
		return len(self.vertices) - 1

	def face(self, indices: list[int]) -> None:
		unique = list(dict.fromkeys(indices))
		if len(unique) >= 3:
			self.faces.append(unique)

	def bridge(self, first: list[int], second: list[int], *, closed: bool = True) -> None:
		"""Joins two rings of equal length, or fans a ring into a single pole vertex."""
		count = max(len(first), len(second))
		if count < 2:
			return
		for index in range(count if closed else count - 1):
			following = (index + 1) % count
			if len(first) == 1:
				self.face([first[0], second[following], second[index]])
			elif len(second) == 1:
				self.face([first[index], first[following], second[0]])
			else:
				self.face([first[index], first[following], second[following], second[index]])

	def merge(self, other: "Surface") -> None:
		base = len(self.vertices)
		self.vertices.extend(other.vertices)
		self.normals.extend(other.normals)
		self.faces.extend([[base + index for index in face] for face in other.faces])

	def to_mesh(self, name: str) -> bpy.types.Mesh:
		faces = self.faces if self.crease_deg is not None else [self._oriented(face) for face in self.faces]
		mesh = bpy.data.meshes.new(name)
		mesh.from_pydata([tuple(vertex) for vertex in self.vertices], [], faces, shade_flat=False)
		mesh.validate(clean_customdata=False)
		mesh.update()
		if self.crease_deg is None:
			mesh.normals_split_custom_set_from_vertices([tuple(normal) for normal in self.normals])
		else:
			self._crease(mesh)
		return mesh

	def _oriented(self, face: list[int]) -> list[int]:
		"""Reverses a face whose winding disagrees with its vertex normals."""
		winding = Vector((0.0, 0.0, 0.0))
		expected = Vector((0.0, 0.0, 0.0))
		for index, current in enumerate(face):
			a = self.vertices[current]
			b = self.vertices[face[(index + 1) % len(face)]]
			winding.x += (a.y - b.y) * (a.z + b.z)
			winding.y += (a.z - b.z) * (a.x + b.x)
			winding.z += (a.x - b.x) * (a.y + b.y)
			expected += self.normals[current]
		return face if winding.dot(expected) >= 0 else face[::-1]

	def _crease(self, mesh: bpy.types.Mesh) -> None:
		limit = radians(self.crease_deg)
		editable = bmesh.new()
		editable.from_mesh(mesh)
		bmesh.ops.recalc_face_normals(editable, faces=list(editable.faces))
		editable.normal_update()
		for face in editable.faces:
			face.smooth = True
		for edge in editable.edges:
			edge.smooth = edge.calc_face_angle(0.0) <= limit
		editable.to_mesh(mesh)
		editable.free()
		mesh.update()
