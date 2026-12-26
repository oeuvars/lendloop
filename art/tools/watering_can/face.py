"""The steel face of the rose with its holes."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Bore, Frame, Plane
from materials.types import Finish

from .axis import Axis
from .constants import HOLES, ROSE


class Face:
	"""A slightly domed steel plate with holes in even rings, black behind them."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis

	def build(self) -> None:
		at = self._axis.at(self._axis.length + ROSE.front - ROSE.rim_proud - ROSE.dome)
		# The sheet lies square to the spout and w is out of the rose.
		frame = Frame(at, self._axis.side, self._axis.up, self._axis.heading)
		outline = [
			(ROSE.plate * cos(turn), ROSE.plate * sin(turn))
			for turn in (2 * pi * step / ROSE.segments for step in range(ROSE.segments))
		]
		bore = Bore(radius=HOLES.radius, chamfer=HOLES.chamfer, depth=HOLES.depth)
		panel = self.geometry.perforations.build(outline, self._centres(), bore, onto=Plane(frame))
		self.geometry.add("rose-plate", self._domed(panel.sheet, frame), Finish.SATIN_STEEL)
		self.geometry.add("rose-floors", self._domed(panel.floors, frame), Finish.MATTE_BLACK)

	def _centres(self) -> list[tuple[float, float]]:
		"""One hole in the middle and rings round it, each with six more than the one inside it."""
		centres = [(0.0, 0.0)]
		for ring in range(1, HOLES.rings + 1):
			count = HOLES.per_ring * ring
			for step in range(count):
				turn = 2 * pi * step / count
				centres.append((ring * HOLES.pitch * cos(turn), ring * HOLES.pitch * sin(turn)))
		return centres

	def _domed(self, surface: Surface, frame: Frame) -> Surface:
		"""Swells a flat sheet toward its middle and leans its normals to match."""
		for index, position in enumerate(surface.vertices):
			offset = position - frame.origin
			u, v = offset.dot(frame.u), offset.dot(frame.v)
			share = (u * u + v * v) / ROSE.plate**2
			surface.vertices[index] = position + frame.w * (ROSE.dome * max(1.0 - share, 0.0))
			lean = (frame.u * u + frame.v * v) * (2.0 * ROSE.dome / ROSE.plate**2)
			normal: Vector = surface.normals[index]
			surface.normals[index] = (normal + lean * normal.dot(frame.w)).normalized()
		return surface
