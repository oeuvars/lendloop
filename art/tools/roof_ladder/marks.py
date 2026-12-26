"""The screws at the treads and the rating."""

from __future__ import annotations

from math import ceil, cos, hypot, pi, sqrt

import numpy as np

from fittings import Fittings
from fittings.types import ScrewSpec
from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Extrusion
from materials.types import Finish

from .constants import MARK, PLATE, SIDES, STILE, TREAD
from .slope import Slope
from .stiles import Stiles


class Marks:
	"""A button head on the outer face of each stile at every tread and the length on a plate on the near one."""

	def __init__(self, geometry: Geometry, fittings: Fittings, slope: Slope, stiles: Stiles) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._slope = slope
		self._stiles = stiles

	def build(self) -> None:
		for number in range(1, TREAD.count + 1):
			for side, sign in SIDES.items():
				self._screw(f"screw-{number}-{side}", TREAD.along(number), sign)
		self._rating()

	def _screw(self, name: str, along: float, sign: float) -> None:
		seat = self._slope.point(along, sign * STILE.outer_face, 0.0)
		outward = self._slope.across * sign
		self._fittings.screw(ScrewSpec(name, tuple(seat), tuple(outward), radius=MARK.screw_radius))

	def _rating(self) -> None:
		"""Prints the length on a small plate that lies on the crowned face of the near stile."""
		near = SIDES["near"]
		outline = self._stiles.outline()
		path = sorted((point for point in outline if point.ny * near > MARK.rating_face), key=lambda point: point.x)
		onto = Extrusion(self._stiles.frame(near), tuple(path))
		self._plate(onto)
		points, faces = self.geometry.lettering.filled(MARK.rating, cap_height=MARK.rating_height, align="center")
		# The ladder climbs to the left of the picture, so the print reads down the slope.
		laid = [(self._station(onto, PLATE.level + up), PLATE.along - right) for right, up in points]
		sliced = self.geometry.sheets.sliced((laid, faces), step=TESSELLATION.print_step)
		height = PLATE.proud + TESSELLATION.print_lift
		self.geometry.add("rating", self.geometry.sheets.placed(sliced, onto, height=height), Finish.DARK_PRINT)

	def _plate(self, onto: Extrusion) -> None:
		"""A raised rounded rectangle that follows the crown of the face, with the edge of its own face eased."""
		length, height = PLATE.size
		plate = Surface(crease_deg=PLATE.crease_deg)
		top: list[list[int]] = []
		bottom: list[list[int]] = []
		for offset in self._samples(length / 2):
			from_end = length / 2 - abs(offset)
			reach = height / 2
			if from_end < PLATE.corner:
				reach += sqrt(PLATE.corner**2 - (PLATE.corner - from_end) ** 2) - PLATE.corner
			places = [(self._station(onto, PLATE.level + up), up) for up in self._samples(reach)]
			along = PLATE.along + offset
			top.append(
				[
					plate.vertex(onto.point(station, along, self._rise(from_end, height / 2 - abs(up))))
					for station, up in places
				]
			)
			bottom.append([plate.vertex(onto.point(station, along, 0.0)) for station, _ in places])
		for columns in (top, bottom):
			for first, second in zip(columns, columns[1:]):
				plate.bridge(first, second, closed=False)
		plate.bridge(self._rim(top), self._rim(bottom))
		self.geometry.add("rating-plate", plate, Finish.OFF_WHITE_PLASTIC)

	def _rim(self, columns: list[list[int]]) -> list[int]:
		"""The outermost vertices of a grid of columns, in order round it."""
		low = [column[0] for column in columns]
		high = [column[-1] for column in columns]
		return low + columns[-1] + high[::-1] + columns[0][::-1]

	def _samples(self, half: float) -> list[float]:
		"""Places from minus half to half, close together over the corner radius at both ends."""
		steps = range(PLATE.corner_steps + 1)
		depths = [PLATE.corner * (1 - cos(step * pi / 2 / PLATE.corner_steps)) for step in steps]
		inner = half - PLATE.corner
		between = np.linspace(-inner, inner, ceil(PLATE.size[0] / PLATE.spacing) + 1)[1:-1]
		return [depth - half for depth in depths] + between.tolist() + [half - depth for depth in depths[::-1]]

	def _rise(self, from_end: float, from_side: float) -> float:
		"""Height of the face of the plate at those distances from its end and its side."""
		beyond = (max(PLATE.corner - from_end, 0.0), max(PLATE.corner - from_side, 0.0))
		inside = PLATE.corner - hypot(*beyond) if all(beyond) else min(from_end, from_side)
		short = PLATE.ease - min(max(inside, 0.0), PLATE.ease)
		return PLATE.proud - PLATE.ease + sqrt(PLATE.ease**2 - short**2)

	def _station(self, onto: Extrusion, level: float) -> float:
		"""Length along the face at that height out of the roof."""
		return float(np.interp(level, [point.x for point in onto.path], onto.stations))
