"""The load the jack is made for."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import PLATES, RATING, SIDES
from .frames import Frames


class Rating:
	"""Dark print on the outside of the near plate."""

	def __init__(self, geometry: Geometry, frames: Frames) -> None:
		self.geometry = geometry
		self._frames = frames

	def build(self) -> None:
		x, z = RATING.middle
		face = SIDES["near"] * (PLATES.offset + PLATES.thickness / 2)
		side = self._frames.side(face)
		# The viewer of the near side faces +Y, so the words read toward +X and their face points to -Y.
		onto = Frame(side.point(x, z, 0.0), side.u, side.v, -side.w)
		words = self.geometry.lettering.flat(RATING.text, frame=onto, cap_height=RATING.cap_height)
		self.geometry.add("rating", words, Finish.DARK_PRINT)
