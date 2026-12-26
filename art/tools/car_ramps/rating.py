"""The load the pair is made for."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import RAMP, RATING, SIDES


class Rating:
	"""Dark print on the outside of a near plate."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, name: str, origin: Vector) -> None:
		x, z = RATING.middle
		at = origin + Vector((x, SIDES["near"] * (RAMP.inner + RAMP.wall), z))
		# The viewer of the near side faces +Y, so the words read toward +X and their face points to -Y.
		onto = Frame(at, Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, -1.0, 0.0)))
		words = self.geometry.lettering.flat(RATING.text, frame=onto, cap_height=RATING.cap_height)
		self.geometry.add(f"{name}-rating", words, Finish.DARK_PRINT)
