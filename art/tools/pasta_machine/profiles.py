"""The two ways most parts of this machine are made: turned about a line, or cut from a side view."""

from __future__ import annotations

import bpy
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame, PathPoint, Pocket
from materials.types import Finish


class Profiles:
	"""Turns lathe profiles about any line and extrudes side views along X."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def axis(self, start: tuple[float, float, float], heading: tuple[float, float, float]) -> Frame:
		"""A frame whose u runs from start along heading, for a lathe."""
		along = Vector(heading).normalized()
		side = along.orthogonal().normalized()
		return Frame(Vector(start), along, side, along.cross(side))

	def turned(
		self, name: str, frame: Frame, corners: list[Corner], finish: Finish, *, segments: int | None = None
	) -> bpy.types.Object:
		"""A part turned from (along, radius, fillet) corners, listed from the low end of the axis to the high end."""
		profile = self.geometry.paths.rounded(corners, closed=False)
		return self.lathed(name, frame, profile, finish, segments=segments)

	def lathed(
		self, name: str, frame: Frame, profile: list[PathPoint], finish: Finish, *, segments: int | None = None
	) -> bpy.types.Object:
		options = {} if segments is None else {"segments": segments}
		return self.geometry.add(name, self.geometry.lathes.build(frame, profile, **options), finish)

	def rod(
		self,
		name: str,
		start: tuple[float, float, float],
		end: tuple[float, float, float],
		radius: float,
		edge: float,
		finish: Finish,
	) -> bpy.types.Object:
		"""A round bar with eased ends from one point to another."""
		length = (Vector(end) - Vector(start)).length
		return self.turned(
			name,
			self.axis(start, tuple(Vector(end) - Vector(start))),
			[(0.0, 0.0, 0), (0.0, radius, edge), (length, radius, edge), (length, 0.0, 0)],
			finish,
		)

	def extruded(
		self,
		corners: tuple[Corner, ...],
		*,
		span: tuple[float, float],
		bevel: float | tuple[float, float],
		side: float = 1.0,
		end_pockets: list[Pocket] | None = None,
	) -> Surface:
		"""A side view in (y, z) extruded along X. span counts outward toward the side, +1 for +X and -1 for -X."""
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((0.0, side, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((side, 0.0, 0.0))
		)
		outline = self.geometry.paths.rounded([(side * y, z, radius) for y, z, radius in corners])
		return self.geometry.slabs.build(frame, outline, span=span, bevel=bevel, end_pockets=end_pockets)
