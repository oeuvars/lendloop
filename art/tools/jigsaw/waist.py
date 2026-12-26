"""The black block between the shoe and the body."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BODY, SHOE, WAIST


class Waist:
	"""Leaves a shadow gap between the shoe and the body."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		up = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		front, rear = WAIST.span
		outline = self.geometry.paths.box(
			((front + rear) / 2, 0.0), (rear - front, 2 * WAIST.half_width), WAIST.corner
		)
		span = (SHOE.thickness - WAIST.edge, BODY.bottom + WAIST.sink)
		part = self.geometry.add(
			"waist", self.geometry.slabs.build(up, outline, span=span, bevel=WAIST.edge), Finish.MATTE_BLACK
		)
		# Mirrored in the shoe it is a brown grey cloud on the aluminium.
		part.visible_glossy = False
