"""The lead: out of the rear of the loop, in an arc to the neat bundle on the floor and on to its plug."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import CoilSpec, LeadRun
from geometry import Geometry

from .constants import COIL_LAY, CORD


class Cord:
	"""Runs the shared mains lead through the turns of the shared coil."""

	def __init__(self, geometry: Geometry) -> None:
		self._fittings = Fittings(geometry)

	@property
	def bundle(self) -> CoilSpec:
		return CoilSpec(
			middle=COIL_LAY.middle,
			heading=(0.0, 0.0, 1.0),
			radius=COIL_LAY.radius,
			cable_radius=COIL_LAY.cable_radius,
			turns=COIL_LAY.turns,
			across=COIL_LAY.across,
			enter_deg=COIL_LAY.enter_deg,
			leave_deg=COIL_LAY.leave_deg,
			clockwise=True,
		)

	def turns(self) -> list[tuple[float, float, float]]:
		"""The knots of the line through the bundle."""
		return self._fittings.coil(self.bundle)

	def build(self) -> None:
		self._fittings.lead(
			LeadRun(
				exit=CORD.exit,
				exit_heading=CORD.exit_heading,
				through=(*CORD.approach, *self.turns(), *CORD.tail),
				plug=CORD.plug,
				plug_heading=CORD.plug_heading,
				pin_roll_deg=CORD.pin_roll_deg,
				size=CORD.size,
			)
		)
