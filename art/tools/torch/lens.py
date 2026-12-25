"""The thick glass lens in front of the reflector."""

from __future__ import annotations

from math import hypot

from geometry import Geometry
from geometry.types import PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import HEAD, LENS


class Lens:
	"""A slightly domed glass disc with a bevelled rim, seated in the bezel."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		seat = HEAD.bezel_span[0] + HEAD.lens_recess
		radius = HEAD.bore_radius - LENS.play
		face = radius - LENS.bevel

		dome = []
		for step in range(LENS.steps + 1):
			reach = face * step / LENS.steps
			slope = 2 * LENS.dome * reach / face**2
			size = hypot(1.0, slope)
			dome.append(PathPoint(seat - LENS.dome * (1 - (reach / face) ** 2), reach, -1 / size, slope / size))
		self._turned("lens-face", dome, Finish.CLEAR_LENS)

		slant = 0.5**0.5
		rim = [
			PathPoint(seat, face, -slant, slant),
			PathPoint(seat + LENS.bevel, radius, -slant, slant),
			PathPoint(seat + LENS.bevel, radius, 0.0, 1.0),
			PathPoint(seat + LENS.thickness, radius, 0.0, 1.0),
		]
		self._turned("lens-rim", rim, Finish.LENS_EDGE)

		back = seat + LENS.thickness
		self._turned("lens-back", [PathPoint(back, radius, 1.0, 0.0), PathPoint(back, 0.0, 1.0, 0.0)], Finish.CLEAR_LENS)

	def _turned(self, name: str, profile: list[PathPoint], finish: Finish) -> None:
		self.geometry.add(name, self.geometry.lathes.build(self.axis.frame, profile), finish)
