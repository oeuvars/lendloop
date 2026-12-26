"""The plain steel button head that the tools share."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import RIVET
from .types import RivetSpec


class Rivet:
	"""Turns a domed head on the face it sits on, so that all heads are one head in different sizes."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: RivetSpec) -> None:
		radius = spec.radius
		dome = self.geometry.paths.domed(
			end=radius * RIVET.rise, radius=radius, edge=radius * RIVET.edge, dome=radius * RIVET.dome
		)
		profile = [PathPoint(-radius * RIVET.root, radius, 0.0, 1.0), *dome]
		outward = Vector(spec.outward).normalized()
		# A head is round all the way, so any direction square to its axis will do.
		side = outward.orthogonal().normalized()
		surface = self.geometry.lathes.build(Frame(Vector(spec.seat), outward, side, outward.cross(side)), profile)
		self.geometry.add(spec.name, surface, Finish.SATIN_STEEL)
