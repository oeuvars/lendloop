"""Dust port on the rear end of the body."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BODY, FACE, PORT


class Port:
	"""A short open tube with a rounded lip."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		axis = Frame(
			Vector((BODY.length / 2, 0.0, FACE.center_z)),
			Vector((1, 0, 0)),
			Vector((0, 1, 0)),
			Vector((0, 0, 1)),
		)
		profile = self.geometry.paths.rounded(
			[
				(-PORT.root, PORT.radius, 0),
				(PORT.length, PORT.radius, PORT.lip),
				(PORT.length, PORT.bore, PORT.lip),
				(PORT.floor, PORT.bore, 0),
				(PORT.floor, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add("dust-port", self.geometry.lathes.build(axis, profile), Finish.MATTE_BLACK)
