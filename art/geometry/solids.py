"""Meshes of solids given as signed distances, by surface nets."""

from __future__ import annotations

from math import ceil, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

from .constants import SOLID, SURFACE_NET, TESSELLATION
from .surface import Surface
from .types import Bounds, Field, Frame, Half, PathPoint, Parted, Perforated, Pocket


class Solids:
	"""Turns a field f(x, y, z) into a smooth mesh whose normals are the field's gradient.

	Every edge of a solid needs a radius of at least two cells, or it looks ragged.
	Sharper parts stay with slabs, lathes and sheets.
	"""

	def mesh(self, field: Field, bounds: Bounds, *, cell: float) -> Surface:
		"""The closed surface of the solid. bounds must hold all of it."""
		return self._nets(field, [self._nodes(bounds, axis, cell) for axis in range(3)], cell=cell)[0]

	def half(self, field: Field, bounds: Bounds, *, cell: float, axis: int, at: float, side: float) -> Half:
		"""The surface on one side of a plane across an axis, open along it.

		side is -1 to keep what lies below the plane and 1 to keep what lies above.
		A layer of nodes lies exactly on the plane, with a ghost layer behind it
		that repeats its values, and the vertices between the two only move within
		the plane.
		"""
		nodes = [self._nodes(bounds, other, cell) for other in range(3)]
		low, high = bounds[0][axis], bounds[1][axis]
		reach = (at - low if side < 0 else high - at) + SOLID.padding * cell
		steps = np.arange(-1, ceil(reach / cell) + 1)
		nodes[axis] = np.sort(at + side * cell * steps)
		ghost = len(nodes[axis]) - 1 if side < 0 else 0
		surface, on_plane = self._nets(field, nodes, cell=cell, axis=axis, at=at, ghost=ghost)
		rims = self._loops(surface.faces)
		if any(not on_plane[index] for rim in rims for index in rim):
			raise RuntimeError("The half has an open edge away from its plane")
		return Half(surface=surface, rims=rims, axis=axis, side=side)

	def parted(
		self,
		field: Field,
		bounds: Bounds,
		*,
		cell: float,
		axis: int,
		at: float,
		gap: float,
		edge: float,
		depth: float,
	) -> Parted:
		"""Two halves of a moulding, gap apart, with the groove of the part line between them.

		Each half rounds over into a wall that runs depth below the skin, and the
		core is a narrow floor from one wall to the other.
		"""
		halves = [
			self.half(field, bounds, cell=cell, axis=axis, at=at + side * (gap / 2 + edge), side=side)
			for side in (-1.0, 1.0)
		]
		inner = [self._lipped(half, edge=edge, depth=depth) for half in halves]
		core = self._floor_strip(halves[0].surface, inner[0], axis=axis, to=at + gap / 2)
		return Parted(near=halves[0].surface, far=halves[1].surface, core=core)

	def recess(
		self,
		surface: Surface,
		frame: Frame,
		*,
		span: tuple[tuple[float, float], tuple[float, float]],
		pockets: list[Pocket],
	) -> Perforated:
		"""Cuts pockets into a flat face of a meshed solid.

		frame lies on the face with w leaving the solid. The faces inside the
		rectangle span, given as two (u, v) corners, leave the surface. The sheet
		that comes back fills their place round the lips of the pockets, and the
		walls below the lips and the floors are apart to take a dark finish.
		"""
		local = np.array([vertex - frame.origin for vertex in surface.vertices], dtype=np.float64)
		u, v, w = (local @ np.array(axis, dtype=np.float64) for axis in (frame.u, frame.v, frame.w))
		(low_u, low_v), (high_u, high_v) = span
		flat = np.abs(w) < SOLID.flat_slack
		kept, taken = [], []
		for face in surface.faces:
			inside = (
				all(flat[index] for index in face)
				and low_u < sum(u[index] for index in face) / len(face) < high_u
				and low_v < sum(v[index] for index in face) / len(face) < high_v
			)
			(taken if inside else kept).append(face)
		loops = self._loops(taken)
		if len(loops) != 1:
			raise RuntimeError(f"The faces in the rectangle leave {len(loops)} edges, not one. Is all of it flat?")

		sheet, dark = Surface(), Surface()
		rim = [sheet.vertex(surface.vertices[index], surface.normals[index]) for index in loops[0]]
		outlines = [[Vector((u[index], v[index], 0.0)) for index in loops[0]]]
		lips = []
		for pocket in pockets:
			lip = self._ring(sheet, frame, pocket.outline, offset=pocket.lip, level=0.0, radial=0.0, axial=1.0)
			lips.append(lip)
			rim.extend(lip)
			outlines.append(
				[Vector((p.x + p.nx * pocket.lip, p.y + p.ny * pocket.lip, 0.0)) for p in pocket.outline]
			)
		for triangle in tessellate_polygon(outlines):
			sheet.face([rim[index] for index in triangle])
		for pocket, lip in zip(pockets, lips):
			self._pocket(sheet, dark, frame, pocket, lip)

		surface.faces = kept
		self._compact(surface)
		return Perforated(sheet=sheet, floors=dark)

	def _pocket(self, sheet: Surface, dark: Surface, frame: Frame, pocket: Pocket, lip: list[int]) -> None:
		"""The rounded lip on the sheet, then the wall and the floor."""
		previous = lip
		for step in range(1, TESSELLATION.lip_segments + 1):
			angle = pi / 2 * step / TESSELLATION.lip_segments
			ring = self._ring(
				sheet,
				frame,
				pocket.outline,
				offset=pocket.lip * (1 - sin(angle)),
				level=-pocket.lip * (1 - cos(angle)),
				radial=-sin(angle),
				axial=cos(angle),
			)
			sheet.bridge(previous, ring)
			previous = ring
		head = self._ring(dark, frame, pocket.outline, offset=0.0, level=-pocket.lip, radial=-1.0, axial=0.0)
		foot = self._ring(dark, frame, pocket.outline, offset=0.0, level=-pocket.depth, radial=-1.0, axial=0.0)
		dark.bridge(head, foot)
		dark.face(self._ring(dark, frame, pocket.outline, offset=0.0, level=-pocket.depth, radial=0.0, axial=1.0))

	def _ring(
		self,
		surface: Surface,
		frame: Frame,
		outline: list[PathPoint],
		*,
		offset: float,
		level: float,
		radial: float,
		axial: float,
	) -> list[int]:
		return [
			surface.vertex(
				frame.point(point.x + point.nx * offset, point.y + point.ny * offset, level),
				frame.direction(point.nx * radial, point.ny * radial, axial),
			)
			for point in outline
		]

	def _nodes(self, bounds: Bounds, axis: int, cell: float) -> np.ndarray:
		"""Grid positions along one axis, off the round numbers so that no node lies on a flat face."""
		start = bounds[0][axis] - (SOLID.padding + SOLID.offset) * cell
		end = bounds[1][axis] + SOLID.padding * cell
		return start + cell * np.arange(ceil((end - start) / cell) + 1)

	def _nets(
		self,
		field: Field,
		nodes: list[np.ndarray],
		*,
		cell: float,
		axis: int | None = None,
		at: float = 0.0,
		ghost: int = 0,
	) -> tuple[Surface, np.ndarray]:
		"""The surface and which of its vertices lie on the plane."""
		values = self._sampled(field, nodes)
		if axis is not None:
			layer = [slice(None)] * 3
			layer[axis] = slice(ghost, ghost + 1)
			values[tuple(layer)] = np.take(values, [ghost - 1 if ghost else 1], axis=axis)
		inside = values < 0

		# One vertex in every cell whose corners differ, at the mean of the crossings of its edges.
		shape = tuple(length - 1 for length in values.shape)
		count = np.zeros(shape, dtype=np.uint8)
		for corner in SURFACE_NET.corners:
			count += inside[tuple(slice(o, o + n) for o, n in zip(corner, shape))]
		cells = np.argwhere((count > 0) & (count < len(SURFACE_NET.corners)))
		corner_values = np.stack([values[tuple((cells + corner).T)] for corner in SURFACE_NET.corners], axis=1)
		total = np.zeros((len(cells), 3))
		crossings = np.zeros(len(cells))
		for first, second in SURFACE_NET.edges:
			a, b = corner_values[:, first], corner_values[:, second]
			crosses = (a < 0) != (b < 0)
			share = np.where(crosses, a / np.where(crosses, a - b, 1.0), 0.0)
			start = np.array(SURFACE_NET.corners[first], dtype=np.float64)
			step = np.array(SURFACE_NET.corners[second], dtype=np.float64) - start
			total += np.where(crosses[:, None], start + share[:, None] * step, 0.0)
			crossings += crosses
		local = total / crossings[:, None]
		points = np.stack([nodes[k][cells[:, k]] for k in range(3)], axis=1) + local * cell

		# One quad round every grid edge that crosses, turned to face out of the solid.
		numbers = np.full(shape, -1, dtype=np.int64)
		numbers[tuple(cells.T)] = np.arange(len(cells))
		quads = []
		for d in range(3):
			a, b = (d + 1) % 3, (d + 2) % 3
			lower, upper = [slice(None)] * 3, [slice(None)] * 3
			lower[d], upper[d] = slice(0, -1), slice(1, None)
			lower[a] = upper[a] = slice(1, -1)
			lower[b] = upper[b] = slice(1, -1)
			crossed = np.argwhere(inside[tuple(lower)] != inside[tuple(upper)])
			crossed[:, a] += 1
			crossed[:, b] += 1
			around = []
			for step_a, step_b in ((-1, -1), (0, -1), (0, 0), (-1, 0)):
				index = crossed.copy()
				index[:, a] += step_a
				index[:, b] += step_b
				around.append(numbers[tuple(index.T)])
			quad = np.stack(around, axis=1)
			leaving = inside[tuple(crossed.T)]
			quads.append(np.where(leaving[:, None], quad, quad[:, ::-1]))
		faces = np.concatenate(quads)

		on_plane = np.zeros(len(cells), dtype=bool)
		if axis is not None:
			on_plane = cells[:, axis] == (ghost - 1 if ghost else 0)
			points[on_plane, axis] = at
		points = self._settled(field, points, cell=cell, axis=axis, on_plane=on_plane)
		normals = self._gradient(field, points, cell)
		normals /= np.linalg.norm(normals, axis=1)[:, None]

		surface = Surface()
		surface.vertices = [Vector(point) for point in points.tolist()]
		surface.normals = [Vector(normal) for normal in normals.tolist()]
		surface.faces = faces.tolist()
		return surface, on_plane

	def _sampled(self, field: Field, nodes: list[np.ndarray]) -> np.ndarray:
		"""The field at every node, a slab of the first axis at a time to spare memory."""
		x, y, z = nodes
		values = np.empty((len(x), len(y), len(z)))
		for start in range(0, len(x), SOLID.slab):
			part = x[start : start + SOLID.slab]
			values[start : start + SOLID.slab] = field(part[:, None, None], y[None, :, None], z[None, None, :])
		return values

	def _gradient(self, field: Field, points: np.ndarray, cell: float) -> np.ndarray:
		probe = cell * SOLID.probe
		columns = []
		for axis in range(3):
			offset = np.zeros(3)
			offset[axis] = probe
			ahead, behind = points + offset, points - offset
			columns.append((field(*ahead.T) - field(*behind.T)) / (2 * probe))
		return np.stack(columns, axis=1)

	def _settled(
		self,
		field: Field,
		points: np.ndarray,
		*,
		cell: float,
		axis: int | None,
		on_plane: np.ndarray,
	) -> np.ndarray:
		"""The points moved onto the surface along the gradient, no step longer than a cell."""
		for _step in range(SOLID.steps):
			gradient = self._gradient(field, points, cell)
			if axis is not None:
				gradient[on_plane, axis] = 0.0
			length = np.maximum((gradient**2).sum(axis=1), SOLID.flattest)
			move = -(field(*points.T) / length)[:, None] * gradient
			size = np.linalg.norm(move, axis=1)
			move *= np.minimum(1.0, cell / np.maximum(size, SOLID.flattest))[:, None]
			points = points + move
		return points

	def _loops(self, faces: list[list[int]]) -> list[list[int]]:
		"""The closed edges of a set of faces that all wind the same way."""
		edges = {(face[index - 1], face[index]) for face in faces for index in range(len(face))}
		following: dict[int, int] = {}
		for start, end in edges:
			if (end, start) in edges:
				continue
			if start in following:
				raise RuntimeError("Two open edges meet in one vertex")
			following[start] = end
		loops = []
		while following:
			first = current = min(following)
			loop = []
			while True:
				loop.append(current)
				current = following.pop(current)
				if current == first:
					break
			loops.append(loop)
		return loops

	def _lipped(self, half: Half, *, edge: float, depth: float) -> list[list[tuple[int, Vector]]]:
		"""Rounds the open edge of a half over into a wall that runs straight in.

		Returns the foot of the wall as (vertex, direction out of the solid) pairs.
		"""
		surface = half.surface
		across = Vector((0.0, 0.0, 0.0))
		# Toward the other half.
		across[half.axis] = -half.side
		feet = []
		for rim in half.rims:
			outward = []
			for index in rim:
				direction = surface.normals[index].copy()
				direction[half.axis] = 0.0
				outward.append(direction.normalized())
			start = [surface.vertices[index].copy() for index in rim]

			def ring(inward: float, over: float, normal_of) -> list[int]:
				return [
					surface.vertex(point - out * inward + across * over, normal_of(out))
					for point, out in zip(start, outward)
				]

			previous = rim
			for step in range(1, TESSELLATION.lip_segments + 1):
				angle = pi / 2 * step / TESSELLATION.lip_segments
				current = ring(
					edge * (1 - cos(angle)),
					edge * sin(angle),
					lambda out, angle=angle: out * cos(angle) + across * sin(angle),
				)
				surface.bridge(current, previous)
				previous = current
			foot = ring(depth, edge, lambda _out: across)
			surface.bridge(foot, previous)
			feet.append(list(zip(foot, outward)))
		return feet

	def _floor_strip(
		self, surface: Surface, feet: list[list[tuple[int, Vector]]], *, axis: int, to: float
	) -> Surface:
		"""The floor of a groove, from the foot of one wall across to the other."""
		strip = Surface()
		for foot in feet:
			first = [strip.vertex(surface.vertices[index], out) for index, out in foot]
			second = []
			for index, out in foot:
				point = surface.vertices[index].copy()
				point[axis] = to
				second.append(strip.vertex(point, out))
			strip.bridge(second, first)
		return strip

	def _compact(self, surface: Surface) -> None:
		"""Drops the vertices that no face uses."""
		used = sorted({index for face in surface.faces for index in face})
		renumbered = {old: new for new, old in enumerate(used)}
		surface.vertices = [surface.vertices[index] for index in used]
		surface.normals = [surface.normals[index] for index in used]
		surface.faces = [[renumbered[index] for index in face] for face in surface.faces]
