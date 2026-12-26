"""The two polished flat rollers."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import CHEEKS, ROLLERS
from .profiles import Profiles


class Rollers:
	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		half = ROLLERS.half_length
		reach = CHEEKS.inner + CHEEKS.inner_edge
		for index, y in enumerate(ROLLERS.places):
			self._profiles.rod(
				f"roller-{index}",
				(-half, y, ROLLERS.height),
				(half, y, ROLLERS.height),
				ROLLERS.radius,
				ROLLERS.chamfer,
				Finish.POLISHED_STEEL,
			)
			self._profiles.rod(
				f"roller-axle-{index}",
				(-reach, y, ROLLERS.height),
				(reach, y, ROLLERS.height),
				ROLLERS.axle,
				ROLLERS.chamfer,
				Finish.SATIN_STEEL,
			)
