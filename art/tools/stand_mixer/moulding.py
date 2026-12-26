"""The off-white body: the plate with its column, the head that tilts on it and the part line along the head."""

from __future__ import annotations

from collections.abc import Callable

import numpy as np

from fittings import Fittings
from fittings.types import GrilleSpec
from geometry import Geometry
from geometry.seams import Seams
from geometry.splines import Spline
from geometry.surface import Surface
from geometry.types import Bounds, Field
from materials.types import Finish

from .body_form import BodyForm
from .cap import Cap
from .constants import CAP, MOULDING, PART_SEAM, TILT_SEAM


class Moulding:
	"""Meshes the one field of the body and parts it along its two seams."""

	def __init__(self, geometry: Geometry, form: BodyForm, fittings: Fittings, cap: Cap, *, grille: GrilleSpec) -> None:
		self.geometry = geometry
		self._form = form
		self._fittings = fittings
		self._grille = grille
		self._cap = cap
		self._tilt = Seams(TILT_SEAM)
		self._part = Seams(PART_SEAM)

	def build(self) -> None:
		field = self._form.field()
		skin = self.geometry.solids.mesh(field, self._form.bounds, cell=MOULDING.cell)
		tilt = MOULDING.tilt_height
		line = self._line()
		holes = self._fittings.grille_holes(self._grille)
		# The gap round the hinge cap, cut with the lips of the seam on either side of it.
		low_round, high_round = self._cap.outside(TILT_SEAM), self._cap.outside(PART_SEAM)
		# The two seams have lips of their own, so the head begins where the wider one would leave it.
		offset = (TILT_SEAM.gap - PART_SEAM.gap) / 2 + TILT_SEAM.edge - PART_SEAM.edge

		def below(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(tilt - z, low_round(x, y, z))

		def middle(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			seams = np.minimum(z - tilt - offset, line(x) - z)
			return np.minimum(np.minimum(seams, high_round(x, y, z)), holes(x, y, z))

		def above(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return z - line(x)

		for name, seams, side, cut in (
			("body-base", self._tilt, below, None),
			("body-head", self._part, middle, holes),
			("body-crown", self._part, above, None),
		):
			part, lining = seams.kept(skin, solid=field, side=side, holes=cut)
			self.geometry.add(name, part, Finish.OFF_WHITE_PLASTIC)
			if lining.faces:
				self.geometry.add("vent-walls", lining, Finish.MATTE_BLACK)
		self._cores(field)

	def _line(self) -> Callable[[np.ndarray], np.ndarray]:
		"""Height of the part line at x."""
		spline = Spline(MOULDING.part_line, level=False)
		return lambda at: spline.at(at)[0]

	def _cores(self, field: Field) -> None:
		"""The floors behind the gaps: dark where the head tilts and round the cap, off-white behind the part line."""
		shallow, deep = MOULDING.core_insets
		tilt, reach = MOULDING.tilt_height, MOULDING.core_reach
		fields = self.geometry.fields
		lines = [z for _, z in MOULDING.part_line]
		round_cap, grille = self._cap.bed(), self._fittings.grille_bed(self._grille)

		def dark(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.maximum(field(x, y, z) + deep, np.minimum(np.abs(z - tilt) - reach, round_cap(x, y, z)))

		def light(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			body = fields.shared(field(x, y, z) + shallow, tilt + reach - z, MOULDING.core_cell * 2)
			return np.maximum(body, -np.minimum(round_cap(x, y, z), grille(x, y, z)))

		cap_reach = max(reach, CAP.radius + CAP.gap + CAP.bed_margin)
		self._core("seam-core", dark, (tilt - cap_reach, tilt + cap_reach), Finish.MATTE_BLACK)
		self._core("body-core", light, (tilt + reach, max(lines) + reach), Finish.OFF_WHITE_PLASTIC)

	def _core(self, name: str, field: Field, span: tuple[float, float], finish: Finish) -> None:
		(low_x, low_y, _), (high_x, high_y, _) = self._form.bounds
		room = MOULDING.core_cell * 2
		bounds: Bounds = ((low_x, low_y, span[0] - room), (high_x, high_y, span[1] + room))
		surface: Surface = self.geometry.solids.mesh(field, bounds, cell=MOULDING.core_cell)
		part = self.geometry.add(name, surface, finish)
		part.visible_glossy = False
