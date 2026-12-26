"""The steel rods that hold the plates apart."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import RivetSpec
from materials.types import Finish

from .constants import ARM, PLATES, RODS, SIDES
from .frames import Frames
from .turning import Turning


class Rods:
	"""A rod at the pivot of the arm and one near the front, with button heads outside the plates."""

	def __init__(self, fittings: Fittings, frames: Frames, turning: Turning) -> None:
		self._fittings = fittings
		self._frames = frames
		self._turning = turning

	def build(self) -> None:
		for name, at in (("pivot", ARM.pivot), ("front", RODS.front)):
			self._turning.cylinder(
				f"rod-{name}",
				self._frames.across(at),
				span=(-PLATES.offset, PLATES.offset),
				radius=RODS.radius,
				edge=0.0,
				finish=Finish.SATIN_STEEL,
			)
			for side, sign in SIDES.items():
				self._head(f"rod-{name}-head-{side}", at, sign)

	def _head(self, name: str, at: tuple[float, float], sign: float) -> None:
		"""A head outside the plate on the side of the sign."""
		x, z = at
		face = PLATES.offset + PLATES.thickness / 2
		self._fittings.rivet(RivetSpec(name, (x, sign * face, z), (0.0, sign, 0.0), RODS.head_radius))
