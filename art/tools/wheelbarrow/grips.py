"""The black grips."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import GripSpec

from .constants import GRIP, SIDES
from .runs import FrameRuns


class Grips:
	"""A shared grip over the end of each tube."""

	def __init__(self, fittings: Fittings, runs: FrameRuns) -> None:
		self._fittings = fittings
		self._runs = runs

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._grip(f"grip-{side}", sign)

	def _grip(self, name: str, sign: float) -> None:
		(end, _), (knee, _) = self._runs.corners(sign)[:2]
		along = (end - knee).normalized()
		self._fittings.grip(
			GripSpec(
				name=name,
				start=tuple(end + along * (GRIP.beyond - GRIP.length)),
				heading=tuple(along),
				length=GRIP.length,
				radius=GRIP.radius,
				grooves=GRIP.grooves,
			)
		)
