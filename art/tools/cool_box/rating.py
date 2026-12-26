"""The capacity printed on the front."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from materials.types import Finish

from .constants import RATING
from .walls import Walls


class Rating:
	"""Dark print that lies on the leaning front wall."""

	def __init__(self, geometry: Geometry, walls: Walls) -> None:
		self.geometry = geometry
		self._walls = walls

	def build(self) -> None:
		wall = self._walls.front(*RATING.middle)
		words = self.geometry.lettering.flat(RATING.text, frame=wall, cap_height=RATING.cap_height)
		self.geometry.add("rating", words, Finish.DARK_PRINT)
