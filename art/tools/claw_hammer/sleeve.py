"""The black paint round the middle of the head, cut out of the forging's own mesh."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.surface import Surface

from .constants import SLEEVE


class Sleeve:
	"""Cuts a surface at both ends of the paint, so that the paint ends in a clean line and a small step."""

	def split(self, forging: Surface) -> tuple[Surface, Surface]:
		"""The bare steel and the paint. The paint stands proud of the forging by its thickness."""
		low, high = SLEEVE.span
		below, above_low = self._cut(forging, low)
		painted, above = self._cut(above_low, high)
		below.merge(above)
		return below, self._coat(painted)

	def _cut(self, surface: Surface, level: float) -> tuple[Surface, Surface]:
		"""The faces below and above a level plane, those that cross it split along it."""
		sides = (Surface(), Surface())
		moved: tuple[dict, dict] = ({}, {})

		def take(side: int, key, position: Vector, normal: Vector) -> int:
			if key not in moved[side]:
				moved[side][key] = sides[side].vertex(position, normal)
			return moved[side][key]

		for face in surface.faces:
			heights = [surface.vertices[index].z - level for index in face]
			loops: tuple[list[int], list[int]] = ([], [])
			for place, index in enumerate(face):
				following = face[(place + 1) % len(face)]
				height, next_height = heights[place], heights[(place + 1) % len(face)]
				side = int(height > 0)
				loops[side].append(take(side, index, surface.vertices[index], surface.normals[index]))
				if (height > 0) == (next_height > 0):
					continue
				# The same edge is met from both of its faces and must give the same point.
				first, second = sorted((index, following))
				start, end = surface.vertices[first], surface.vertices[second]
				share = (level - start.z) / (end.z - start.z)
				position = start.lerp(end, share)
				position.z = level
				normal = surface.normals[first].lerp(surface.normals[second], share).normalized()
				for target in (0, 1):
					loops[target].append(take(target, (first, second), position, normal))
			for side in (0, 1):
				sides[side].face(loops[side])
		return sides

	def _coat(self, painted: Surface) -> Surface:
		"""The painted faces pushed out along their normals, with the step down to the steel at both ends."""
		coat = Surface()
		coat.vertices = [
			position + normal * SLEEVE.proud for position, normal in zip(painted.vertices, painted.normals)
		]
		coat.normals = [normal.copy() for normal in painted.normals]
		coat.faces = [list(face) for face in painted.faces]
		directed = {(face[place - 1], face[place]) for face in painted.faces for place in range(len(face))}
		for start, end in directed:
			if (end, start) in directed:
				continue
			# An open edge lies on one of the two ends. The step faces away from the paint.
			level = painted.vertices[start].z
			away = Vector((0.0, 0.0, 1.0 if level > sum(SLEEVE.span) / 2 else -1.0))
			coat.face(
				[
					coat.vertex(painted.vertices[start], away),
					coat.vertex(painted.vertices[end], away),
					coat.vertex(coat.vertices[end], away),
					coat.vertex(coat.vertices[start], away),
				]
			)
		return coat
