"""The saddle that goes under the car."""

from __future__ import annotations

from geometry.types import Corner
from materials.types import Finish

from .constants import SADDLE
from .frames import Frames
from .turning import Turning


class Saddle:
	"""A level steel cup and in it a black rubber pad with rings turned into its face."""

	def __init__(self, frames: Frames, turning: Turning) -> None:
		self._frames = frames
		self._turning = turning

	def build(self) -> None:
		axis = self._frames.upright(SADDLE.seat)
		inside = SADDLE.radius - SADDLE.wall
		cup: list[Corner] = [
			(0.0, 0.0, 0),
			(0.0, SADDLE.radius, SADDLE.belly),
			(SADDLE.height, SADDLE.radius, SADDLE.lip),
			(SADDLE.height, inside, SADDLE.lip),
			(SADDLE.floor, inside, 0),
			(SADDLE.floor, 0.0, 0),
		]
		self._turning.profile("saddle-cup", axis, cup, finish=Finish.SATIN_STEEL)
		self._turning.profile("saddle-pad", axis, self._pad(inside - SADDLE.gap), finish=Finish.MATTE_BLACK)

	def _pad(self, radius: float) -> list[Corner]:
		face = SADDLE.pad_height
		floor = face - SADDLE.ring_depth
		corners: list[Corner] = [(SADDLE.floor, 0.0, 0), (SADDLE.floor, radius, 0), (face, radius, SADDLE.pad_edge)]
		for middle in SADDLE.rings:
			outer, inner = middle + SADDLE.ring_width / 2, middle - SADDLE.ring_width / 2
			corners += [
				(face, outer, SADDLE.ring_edge),
				(floor, outer, SADDLE.ring_edge),
				(floor, inner, SADDLE.ring_edge),
				(face, inner, SADDLE.ring_edge),
			]
		corners.append((face, 0.0, 0))
		return corners
