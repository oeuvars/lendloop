"""The simple solids that several parts of a ramp are made of."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame, PathPoint
from materials.types import Finish


class Parts:
	"""Slabs drawn in the side view and turned parts across the ramp."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def side(self, at: Vector) -> Frame:
		"""A side view through a point, its x up the ramp, y up and z across toward +Y."""
		return Frame(at, Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, 1.0, 0.0)))

	def across(self, at: Vector, sign: float) -> Frame:
		"""An axis across the ramp through a point, its u toward the side of the sign."""
		out = Vector((0.0, sign, 0.0))
		up = Vector((0.0, 0.0, 1.0))
		return Frame(at, out, up, out.cross(up))

	def slab(
		self, name: str, at: Vector, outline: list[PathPoint], *, width: float, edge: float, finish: Finish
	) -> None:
		"""An outline of the side view drawn out to a width, centred on the point across the ramp."""
		surface = self.geometry.slabs.build(self.side(at), outline, span=(-width / 2, width / 2), bevel=edge)
		self.geometry.add(name, surface, finish)

	def cylinder(
		self, name: str, axis: Frame, *, span: tuple[float, float], radius: float, edge: float, finish: Finish
	) -> None:
		start, end = span
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), finish)
