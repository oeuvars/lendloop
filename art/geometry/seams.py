"""Seams that run along any line over a meshed solid, as round a pad that is let into a moulding."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from .surface import Surface
from .types import Field, SeamLip


class Seams:
	"""Keeps what lies on one side of a line on a solid and rolls the skin over into a wall along that line.

	Solids.parted does this along a plane across an axis. Here the line is where a second field crosses a
	level, so a part line and the outline of a pad are one kind of seam.
	"""

	def __init__(self, lip: SeamLip) -> None:
		self._lip = lip

	def kept(
		self, surface: Surface, *, solid: Field, side: Field, holes: Field | None = None
	) -> tuple[Surface, Surface]:
		"""The part of the surface of solid where side lies above half the gap, with its wall.

		side is positive on the side that stays and about measures the distance from the line. Where a line is
		the rim of a hole, which holes says by being at its level there, its straight wall comes back apart,
		to take a dark finish.
		"""
		level = self._lip.gap / 2 + self._lip.edge
		part = self._clipped(surface, solid=solid, side=side, level=level)
		lining = Surface()
		for rim in self._rims(part.faces):
			points = np.array([part.vertices[index] for index in rim], dtype=np.float64)
			hole = holes is not None and bool(np.all(np.abs(holes(*points.T) - level) < self._lip.on_rim))
			self._wall(part, rim, side=side, lining=lining if hole else None)
		return part, lining

	def _clipped(self, surface: Surface, *, solid: Field, side: Field, level: float) -> Surface:
		points = np.array(surface.vertices, dtype=np.float64)
		values = side(*points.T) - level
		# A vertex on the line itself counts as kept, or two crossings would coincide in it.
		values = np.where(np.abs(values) < self._lip.snap, self._lip.snap, values)

		kept = values > 0
		crossings: dict[tuple[int, int], int] = {}
		starts: list[np.ndarray] = []
		faces: list[list[int]] = []
		for face in surface.faces:
			inside = [kept[index] for index in face]
			if all(inside):
				faces.append(face)
				continue
			if not any(inside):
				continue
			polygon = []
			for position, first in enumerate(face):
				second = face[(position + 1) % len(face)]
				if kept[first]:
					polygon.append(first)
				if kept[first] != kept[second]:
					edge = (min(first, second), max(first, second))
					if edge not in crossings:
						low, high = edge
						share = values[low] / (values[low] - values[high])
						crossings[edge] = len(points) + len(starts)
						starts.append(points[low] + share * (points[high] - points[low]))
					polygon.append(crossings[edge])
			faces.append(polygon)

		moved = self._onto(np.array(starts), solid=solid, side=side, level=level)
		every = np.concatenate([points, moved])
		moved_normals = self._unit(self._gradient(solid, moved))
		normals = np.concatenate([np.array(surface.normals, dtype=np.float64), moved_normals])
		used = sorted({index for face in faces for index in face})
		renumbered = {old: new for new, old in enumerate(used)}
		part = Surface()
		part.vertices = [Vector(every[index]) for index in used]
		part.normals = [Vector(normals[index]) for index in used]
		part.faces = [[renumbered[index] for index in face] for face in faces]
		return part

	def _onto(self, points: np.ndarray, *, solid: Field, side: Field, level: float) -> np.ndarray:
		"""The points moved onto the surface of the solid and onto the line."""
		for _step in range(self._lip.steps):
			gradient = self._gradient(solid, points)
			length = np.maximum((gradient**2).sum(axis=1), self._lip.flattest)
			points = points - (solid(*points.T) / length)[:, None] * gradient
			normals = self._unit(self._gradient(solid, points))
			along = self._gradient(side, points)
			along -= (along * normals).sum(axis=1)[:, None] * normals
			move = ((level - side(*points.T)) / np.maximum((along**2).sum(axis=1), self._lip.flattest))[:, None] * along
			size = np.linalg.norm(move, axis=1)
			points = points + move * np.minimum(1.0, self._lip.reach / np.maximum(size, self._lip.flattest))[:, None]
		return points

	def _rims(self, faces: list[list[int]]) -> list[list[int]]:
		"""The closed open edges of faces that all wind the same way."""
		edges = {(face[index - 1], face[index]) for face in faces for index in range(len(face))}
		following: dict[int, list[int]] = {}
		for start, end in edges:
			if (end, start) not in edges:
				following.setdefault(start, []).append(end)
		rims = []
		while following:
			current = min(following)
			rim = []
			while current in following:
				rim.append(current)
				ends = following[current]
				successor = ends.pop()
				if not ends:
					del following[current]
				current = successor
			rims.append(rim)
		return rims

	def _wall(self, part: Surface, rim: list[int], *, side: Field, lining: Surface | None) -> None:
		"""Rolls one open edge over toward the gap and runs it straight in."""
		start = np.array([part.vertices[index] for index in rim], dtype=np.float64)
		normals = np.array([part.normals[index] for index in rim], dtype=np.float64)
		across = self._gradient(side, start)
		across -= (across * normals).sum(axis=1)[:, None] * normals
		# Out of the part that stays, into the gap.
		out = -self._unit(across)

		def ring(inward: float, over: float, out_share: float, up_share: float) -> list[int]:
			positions = start - normals * inward + out * over
			shading = out * out_share + normals * up_share
			return [part.vertex(Vector(position), Vector(normal)) for position, normal in zip(positions, shading)]

		previous = rim
		segments = self._lip.segments
		for step in range(1, segments + 1):
			angle = pi / 2 * step / segments
			current = ring(self._lip.edge * (1 - cos(angle)), self._lip.edge * sin(angle), sin(angle), cos(angle))
			part.bridge(current, previous)
			previous = current
		foot = ring(self._lip.depth, self._lip.edge, 1.0, 0.0)
		if lining is None:
			part.bridge(foot, previous)
			return
		head, deep = (
			[lining.vertex(part.vertices[index], part.normals[index]) for index in ids] for ids in (previous, foot)
		)
		lining.bridge(deep, head)

	def _gradient(self, field: Field, points: np.ndarray) -> np.ndarray:
		probe = self._lip.probe
		columns = []
		for axis in range(3):
			offset = np.zeros(3)
			offset[axis] = probe
			columns.append((field(*(points + offset).T) - field(*(points - offset).T)) / (2 * probe))
		return np.stack(columns, axis=1)

	def _unit(self, vectors: np.ndarray) -> np.ndarray:
		return vectors / np.maximum(np.linalg.norm(vectors, axis=1), self._lip.flattest)[:, None]
