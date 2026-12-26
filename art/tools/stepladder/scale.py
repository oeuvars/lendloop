"""The screws at the treads and the numbers beside them."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import ScrewSpec
from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import FRONT_LEG, NUMBER, SIDES, TREAD
from .leans import Leans


class Scale:
	"""A screw on each front stile at every tread and the number of each tread on the near one."""

	def __init__(self, geometry: Geometry, fittings: Fittings, leans: Leans) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._leans = leans

	def build(self) -> None:
		for number in range(1, TREAD.count + 1):
			for side, sign in SIDES.items():
				self._screw(f"screw-{number}-{side}", number, sign)
			self._number(number)

	def _screw(self, name: str, number: int, sign: float) -> None:
		height = TREAD.middle(number)
		seat = (sign * FRONT_LEG.outer_face, self._leans.front.y(height), height)
		self._fittings.screw(ScrewSpec(name, seat, outward=(sign, 0.0, 0.0), radius=TREAD.screw_radius))

	def _number(self, number: int) -> None:
		height = TREAD.top(number) + NUMBER.rise
		face = Frame(
			Vector((FRONT_LEG.outer_face, self._leans.front.y(height), height)),
			Vector((0, 1, 0)),
			Vector((0, 0, 1)),
			Vector((1, 0, 0)),
		)
		self.geometry.add(
			f"number-{number}",
			self.geometry.lettering.flat(str(number), frame=face, cap_height=NUMBER.cap_height),
			Finish.DARK_PRINT,
		)
