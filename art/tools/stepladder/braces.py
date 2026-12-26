"""The tubes across the rear frame."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import BRACE, REAR_LEG, SIDES, TREAD
from .leans import Leans


class Braces:
	"""Tubes of the same aluminium between the rear stiles, each with a black collar at both ends."""

	def __init__(self, geometry: Geometry, leans: Leans) -> None:
		self.geometry = geometry
		self._leans = leans

	def build(self) -> None:
		for index, number in enumerate(BRACE.treads, start=1):
			height = TREAD.middle(number)
			y = self._leans.rear.y(height)
			self._tube(f"brace-{index}", y, height)
			for side, sign in SIDES.items():
				self._collar(f"brace-collar-{index}-{side}", y, height, sign)

	def _tube(self, name: str, y: float, height: float) -> None:
		reach = REAR_LEG.inner_face + BRACE.sink
		profile = self.geometry.paths.rounded(
			[(-reach, BRACE.radius, 0), (reach, BRACE.radius, 0)], closed=False
		)
		self.geometry.add(
			name, self.geometry.lathes.build(self._leans.plan(y=y, z=height), profile), REAR_LEG.finish
		)

	def _collar(self, name: str, y: float, height: float, sign: float) -> None:
		start = REAR_LEG.inner_face - BRACE.collar_length
		end = REAR_LEG.inner_face + BRACE.sink
		profile = self.geometry.paths.rounded(
			[(start, BRACE.radius, 0), (start, BRACE.collar_radius, BRACE.collar_edge), (end, BRACE.collar_radius, 0)],
			closed=False,
		)
		axis = self._leans.plan(y=y, z=height, outward=sign)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.MATTE_BLACK)
