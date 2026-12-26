"""The black brush roller with its rows of tufts."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame, Station
from materials.types import Finish

from .constants import BRUSH


class Brush:
	"""Turns the core and its end discs and stands the tufts on the core in winding rows."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		x, z = BRUSH.middle
		along = Frame(Vector((x, 0.0, z)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)))
		half = BRUSH.half_length
		self._turned("brush-core", along, (-half, half), BRUSH.core_radius, BRUSH.disc_edge)
		start, end = BRUSH.disc_span
		for side, sign in (("near", -1.0), ("far", 1.0)):
			frame = Frame(along.origin, along.u * sign, along.v, along.w)
			self._turned(f"brush-disc-{side}", frame, (start, end), BRUSH.disc_radius, BRUSH.disc_edge)
		self.geometry.add("brush-tufts", self._tufts(along), Finish.MATTE_BLACK)

	def _turned(self, name: str, frame: Frame, span: tuple[float, float], radius: float, edge: float) -> None:
		start, end = span
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		surface = self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add(name, surface, Finish.MATTE_BLACK)

	def _tufts(self, along: Frame) -> Surface:
		surface = Surface()
		root, tip = BRUSH.tuft_span
		reach = BRUSH.half_length - BRUSH.tuft_radius
		for row in range(BRUSH.rows):
			for index in range(BRUSH.tufts):
				share = index / (BRUSH.tufts - 1)
				angle = 2 * pi * (row / BRUSH.rows + BRUSH.turns * share)
				outward = along.v * cos(angle) + along.w * sin(angle)
				middle = along.origin + along.u * (reach * (2 * share - 1))
				stations = [
					Station(middle + outward * root, outward, 0.0),
					Station(middle + outward * tip, outward, tip - root),
				]
				surface.merge(self.geometry.sweeps.round(stations, BRUSH.tuft_radius, segments=BRUSH.tuft_segments))
		return surface
