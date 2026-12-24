"""Rounded extrusions with recesses."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

from .constants import TESSELLATION
from .surface import Surface
from .types import Frame, PathPoint, Pocket


class Slabs:
	"""Extrudes an outline along the frame w axis with rounded edges on both faces.

	The outline must be filleted with radii larger than the edge radius, or the
	inset rings cross themselves at the corners.
	"""

	def build(
		self,
		frame: Frame,
		outline: list[PathPoint],
		*,
		span: tuple[float, float],
		bevel: float | tuple[float, float],
		start_pockets: list[Pocket] | None = None,
		end_pockets: list[Pocket] | None = None,
	) -> Surface:
		start, end = span
		start_radius, end_radius = bevel if isinstance(bevel, tuple) else (bevel, bevel)
		segments = TESSELLATION.bevel_segments
		surface = Surface()
		rings: list[list[int]] = []

		for step in range(segments + 1):
			angle = pi / 2 * (1 - step / segments)
			rings.append(
				self._ring(
					surface,
					frame,
					outline,
					offset=-start_radius * (1 - cos(angle)),
					level=start + start_radius * (1 - sin(angle)),
					radial=cos(angle),
					axial=-sin(angle),
				)
			)
		for step in range(segments + 1):
			angle = pi / 2 * step / segments
			rings.append(
				self._ring(
					surface,
					frame,
					outline,
					offset=-end_radius * (1 - cos(angle)),
					level=end - end_radius + end_radius * sin(angle),
					radial=cos(angle),
					axial=sin(angle),
				)
			)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)

		self._face(surface, frame, outline, rings[0], start_radius, start_pockets or [], level=start, facing=-1.0)
		self._face(surface, frame, outline, rings[-1], end_radius, end_pockets or [], level=end, facing=1.0)
		return surface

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

	def _face(
		self,
		surface: Surface,
		frame: Frame,
		outline: list[PathPoint],
		rim: list[int],
		inset: float,
		pockets: list[Pocket],
		*,
		level: float,
		facing: float,
	) -> None:
		if not pockets:
			surface.face(rim)
			return

		loops = [[Vector((p.x - p.nx * inset, p.y - p.ny * inset, 0.0)) for p in outline]]
		indices = list(rim)
		lips: list[list[int]] = []
		for pocket in pockets:
			lip = self._ring(
				surface, frame, pocket.outline, offset=pocket.lip, level=level, radial=0.0, axial=facing
			)
			lips.append(lip)
			indices.extend(lip)
			loops.append(
				[Vector((p.x + p.nx * pocket.lip, p.y + p.ny * pocket.lip, 0.0)) for p in pocket.outline]
			)
		for triangle in tessellate_polygon(loops):
			surface.face([indices[index] for index in triangle])

		for pocket, lip in zip(pockets, lips):
			previous = lip
			for step in range(1, TESSELLATION.lip_segments + 1):
				angle = pi / 2 * step / TESSELLATION.lip_segments
				ring = self._ring(
					surface,
					frame,
					pocket.outline,
					offset=pocket.lip * (1 - sin(angle)),
					level=level - facing * pocket.lip * (1 - cos(angle)),
					radial=-sin(angle),
					axial=facing * cos(angle),
				)
				surface.bridge(previous, ring)
				previous = ring
			bottom = level - facing * pocket.depth
			wall = self._ring(surface, frame, pocket.outline, offset=0.0, level=bottom, radial=-1.0, axial=0.0)
			surface.bridge(previous, wall)
			floor = self._ring(surface, frame, pocket.outline, offset=0.0, level=bottom, radial=0.0, axial=facing)
			surface.face(floor)
