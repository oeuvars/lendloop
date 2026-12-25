"""The sanding pad and the waist that carries the body."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BODY, PAD


class Pad:
	"""A long black pad with rounded ends and a short waist on it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._pad()
		self._waist()

	def _pad(self) -> None:
		# Extruded across, so that the outline is the side view with its rounded ends.
		side = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))
		outline = self.geometry.paths.box(
			(0.0, PAD.bottom + PAD.thickness / 2), (PAD.length, PAD.thickness), PAD.end_radius
		)
		span = (-PAD.width / 2, PAD.width / 2)
		self.geometry.add(
			"pad", self.geometry.slabs.build(side, outline, span=span, bevel=PAD.side_edge), Finish.MATTE_BLACK
		)

	def _waist(self) -> None:
		up = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		outline = self.geometry.paths.box((0.0, 0.0), PAD.waist_size, PAD.waist_corner)
		span = (PAD.top - PAD.waist_edge, BODY.base + PAD.waist_edge)
		self.geometry.add(
			"waist", self.geometry.slabs.build(up, outline, span=span, bevel=PAD.waist_edge), Finish.MATTE_BLACK
		)
