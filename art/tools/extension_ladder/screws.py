"""The screws at the rungs of the base."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import ScrewSpec

from .constants import BASE, SCREW, SIDES


class Screws:
	"""A button head on the outer face of each base stile at every rung."""

	def __init__(self, fittings: Fittings) -> None:
		self._fittings = fittings

	def build(self) -> None:
		for number in range(1, BASE.rungs + 1):
			for side, sign in SIDES.items():
				seat = (BASE.rung(number), sign * BASE.outer_face, BASE.level)
				name = f"screw-{number}-{side}"
				self._fittings.screw(ScrewSpec(name, seat, outward=(0.0, sign, 0.0), radius=SCREW.radius))
