"""The hood over the cutter."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import HOOD
from .profiles import Profiles


class Hood:
	"""One satin sheet, bent once, with a rolled hem along its lower edge and a return folded down at both ends."""

	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		half = HOOD.half_length
		sheet = self._profiles.extruded(HOOD.outline, span=(-half, half), bevel=HOOD.edge)
		self.geometry.add("hood", sheet, Finish.SATIN_STEEL)
		y, z = HOOD.hem
		self._profiles.rod("hood-hem", (-half, y, z), (half, y, z), HOOD.hem_radius, HOOD.edge, Finish.SATIN_STEEL)
		for name, side in (("hood-return-near", -1.0), ("hood-return-far", 1.0)):
			fold = self._profiles.extruded(
				HOOD.return_outline, span=(half - HOOD.return_thickness, half), bevel=HOOD.edge, side=side
			)
			self.geometry.add(name, fold, Finish.SATIN_STEEL)
