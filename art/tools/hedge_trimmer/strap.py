"""The black band that holds the bundle at one place."""

from __future__ import annotations

from math import atan2, cos, degrees, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import COIL_LAY, STRAP
from .types import Crest


class Strap:
	"""Draws the band tight round the section that the turns have where it sits."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, turns: list[tuple[float, float, float]]) -> list[Crest]:
		"""Builds the band and gives the outside of its upper half, from the outer side to the inner one."""
		held = self._held(turns)
		inner = self._ring(held, COIL_LAY.cable_radius)
		outer = self._ring(held, COIL_LAY.cable_radius + STRAP.thickness)
		angle = radians(STRAP.angle_deg)
		outward = Vector((cos(angle), sin(angle), 0.0))
		up = Vector((0.0, 0.0, 1.0))
		along = up.cross(outward)
		middle = Vector(COIL_LAY.middle)
		surface = Surface(crease_deg=STRAP.crease_deg)

		def loop(profile: list[Crest], side: float) -> list[int]:
			return [
				surface.vertex(middle + outward * p.reach + up * p.height + along * (side * STRAP.width / 2))
				for p in profile
			]

		loops = [loop(inner, -1.0), loop(outer, -1.0), loop(outer, 1.0), loop(inner, 1.0)]
		for first, second in zip(loops, [*loops[1:], loops[0]]):
			surface.bridge(first, second)
		self.geometry.add("strap", surface, Finish.TURNED_BLACK)
		return outer[: STRAP.directions // 2 + 1]

	def _held(self, turns: list[tuple[float, float, float]]) -> list[tuple[float, float]]:
		"""Distance from the middle and height of every turn where the strap sits."""
		points = [Vector(point) for point in turns]
		headings = (points[1] - points[0], points[-1] - points[-2])
		spacing = COIL_LAY.cable_radius / STRAP.samples_per_radius
		stations = self.geometry.sweeps.line(points, headings=headings, spacing=spacing)
		middle = Vector(COIL_LAY.middle)
		held = []
		for station in stations:
			x, y, z = station.point - middle
			if abs((degrees(atan2(y, x)) - STRAP.angle_deg + 180.0) % 360.0 - 180.0) < STRAP.nearby_deg:
				held.append(((x * x + y * y) ** 0.5, z))
		return held

	def _ring(self, held: list[tuple[float, float]], reach: float) -> list[Crest]:
		"""The convex line round the cables at a distance from their axes, one point in every direction."""
		ring = []
		for step in range(STRAP.directions):
			angle = 2 * pi * step / STRAP.directions
			out_reach, out_height = cos(angle), sin(angle)
			r, z = max(held, key=lambda point: point[0] * out_reach + point[1] * out_height)
			ring.append(Crest(r + out_reach * reach, max(z + out_height * reach, 0.0), out_reach, out_height))
		return ring
