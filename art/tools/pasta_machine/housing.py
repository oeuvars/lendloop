"""The satin sheet between the cheeks with its rolled bead."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import HOUSING
from .profiles import Profiles


class Housing:
	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		half = HOUSING.half_length
		sheet = self._profiles.extruded(HOUSING.outline, span=(-half, half), bevel=HOUSING.edge)
		self.geometry.add("housing", sheet, Finish.SATIN_STEEL)
		y, z = HOUSING.bead
		self._profiles.rod(
			"housing-bead", (-half, y, z), (half, y, z), HOUSING.bead_radius, HOUSING.edge, Finish.SATIN_STEEL
		)
