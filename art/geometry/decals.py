"""Printing on a curved strip."""

from __future__ import annotations

from typing import Callable

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import TESSELLATION
from .slicing import Slicer
from .surface import Surface


class Decals:
	"""Drapes a flat sheet over a strip."""

	def __init__(self, slicer: Slicer) -> None:
		self.slicer = slicer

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
		# Narrow rows across the strip, so that the sheet can follow its curve.
		points, faces = self.slicer.cut(sheet.vertices, sheet.faces, step=TESSELLATION.print_step, axis=1)
		surface = Surface()
		for x, y, z in points:
			surface.vertex(Vector((x, y, height(y) + z)), Vector((0.0, -slope(y), 1.0)).normalized())
		for face in faces:
			surface.face(face)
		return surface
