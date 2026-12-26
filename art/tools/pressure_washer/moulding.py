"""The off-white body: one meshed field, parted along a long line that rises to the back."""

from __future__ import annotations

import numpy as np

from fittings import Fittings
from fittings.types import GrilleSpec
from geometry import Geometry
from geometry.seams import Seams
from geometry.splines import Spline
from geometry.types import Bounds, Field
from materials.types import Finish

from .body_form import BodyForm
from .constants import MOULDING, PART_SEAM


class Moulding:
	"""Meshes the body and parts it, with a floor behind the part line."""

	def __init__(self, geometry: Geometry, form: BodyForm, fittings: Fittings, *, grille: GrilleSpec) -> None:
		self.geometry = geometry
		self._form = form
		self._fittings = fittings
		self._grille = grille
		self._seam = Seams(PART_SEAM)
		self._line = Spline(MOULDING.part_line, level=False)

	def build(self) -> None:
		field = self._form.field()
		skin = self.geometry.solids.mesh(field, self._form.bounds, cell=MOULDING.cell)

		def above(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return z - self._line.at(x)[0]

		holes = self._fittings.grille_holes(self._grille)

		def below(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(self._line.at(x)[0] - z, holes(x, y, z))

		for name, side, cut in (("body-shell", above, None), ("body-skirt", below, holes)):
			part, lining = self._seam.kept(skin, solid=field, side=side, holes=cut)
			self.geometry.add(name, part, Finish.OFF_WHITE_PLASTIC)
			if lining.faces:
				self.geometry.add("vent-walls", lining, Finish.MATTE_BLACK)
		self._core(field)

	def _core(self, field: Field) -> None:
		"""The floor behind the part line."""
		fields = self.geometry.fields

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			band = np.abs(z - self._line.at(x)[0]) - MOULDING.core_reach
			return fields.shared(field(x, y, z) + MOULDING.core_inset, band, MOULDING.core_cell * 2)

		(low_x, low_y, _), (high_x, high_y, _) = self._form.bounds
		lines = [z for _, z in MOULDING.part_line]
		room = MOULDING.core_reach + MOULDING.clearance
		bounds: Bounds = ((low_x, low_y, min(lines) - room), (high_x, high_y, max(lines) + room))
		surface = self.geometry.solids.mesh(distance, bounds, cell=MOULDING.core_cell)
		part = self.geometry.add("body-core", surface, Finish.OFF_WHITE_PLASTIC)
		part.visible_glossy = False
