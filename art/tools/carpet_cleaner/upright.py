"""The upright moulding with the recesses of its tanks and the fine dark line round each."""

from __future__ import annotations

import numpy as np

from fittings import Fittings, GrilleSpec
from geometry import Geometry
from geometry.seams import Seams
from geometry.skins import Skin
from geometry.types import Field
from materials.types import Finish

from .constants import CLEAN_TANK, DIRTY_TANK, GRILLE, JOINT, PART_SEAM, UPRIGHT
from .joint import Joint
from .lean import Lean
from .prisms import Prisms


class Upright:
	"""Meshes the leaning body from its side outline, cut back round both tanks and holed for its grille."""

	def __init__(
		self, geometry: Geometry, fittings: Fittings, lean: Lean, prisms: Prisms, joint: Joint
	) -> None:
		self.geometry = geometry
		self._lean = lean
		self._prisms = prisms
		self._fittings = fittings
		self._seams = Seams(PART_SEAM)
		self._joint = joint

	def build(self) -> None:
		body = self._prisms.upright(UPRIGHT.outline, half_width=UPRIGHT.half_width, edge=UPRIGHT.edge)
		tanks = [self.geometry.fields.outline(list(tank.outline)) for tank in (CLEAN_TANK, DIRTY_TANK)]
		cut = self.geometry.fields.cut

		def moulding(a: np.ndarray, y: np.ndarray, h: np.ndarray) -> np.ndarray:
			recesses = np.minimum(tanks[0](a, h), tanks[1](a, h)) - UPRIGHT.gap
			return cut(body(a, y, h), recesses, UPRIGHT.recess_edge)

		leaning, seat = self._lean.field(moulding), self._joint.seat()

		def field(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return cut(leaning(x, y, z), seat(x, y, z), JOINT.seat[1])

		bounds = self._lean.bounds(UPRIGHT.outline, UPRIGHT.half_width, room=UPRIGHT.cell * 2)
		surface = self.geometry.solids.mesh(field, bounds, cell=UPRIGHT.cell)
		grille = self._grille()
		holes = self._fittings.grille_holes(grille)
		part, lining = self._seams.kept(surface, solid=field, side=holes, holes=holes)
		self.geometry.add("upright", part, Finish.OFF_WHITE_PLASTIC)
		self.geometry.add("grille-walls", lining, Finish.MATTE_BLACK)
		self._fittings.grille(grille, skin=Skin(field, bounds))
		for name, tank, others in (("clean", tanks[0], tanks[1]), ("dirty", tanks[1], tanks[0])):
			self._line(name, tank, others)

	def _grille(self) -> GrilleSpec:
		"""The grille as a grid that leans with the upright."""
		columns, rows = GRILLE.count
		places = self.geometry.perforations.grid(GRILLE.center, pitch=GRILLE.pitch, columns=columns, rows=rows)
		return GrilleSpec(
			centers=tuple(self._lean.flank(a, h) for a, h in places),
			radius=GRILLE.radius,
			gap=PART_SEAM.gap,
			floor=GRILLE.floor,
		)

	def _line(self, name: str, tank: Field, other: Field) -> None:
		"""The dark floor of the gap round one tank, a little under the flank."""
		envelope = self.geometry.fields.outline(list(UPRIGHT.outline))
		shared = self.geometry.fields.shared
		inner, outer = UPRIGHT.line_span
		start, reach = UPRIGHT.line_bite
		for side, sign in (("near", -1.0), ("far", 1.0)):

			def ring(a: np.ndarray, y: np.ndarray, h: np.ndarray, sign: float = sign) -> np.ndarray:
				away = tank(a, h)
				band = np.maximum(start - away, away - UPRIGHT.gap - reach)
				# Where the two gaps meet across the rib, each floor ends before the other tank.
				band = np.maximum(band, start - other(a, h))
				held = np.maximum(band, envelope(a, h) + UPRIGHT.line_inset)
				return shared(held, np.abs(y - sign * (inner + outer) / 2) - (outer - inner) / 2, UPRIGHT.line_edge)

			bounds = self._lean.bounds(UPRIGHT.outline, UPRIGHT.half_width, room=UPRIGHT.line_cell * 2)
			low, high = sorted((inner * sign, outer * sign))
			margin = UPRIGHT.line_cell * 2
			bounds = ((bounds[0][0], low - margin, bounds[0][2]), (bounds[1][0], high + margin, bounds[1][2]))
			surface = self.geometry.solids.mesh(self._lean.field(ring), bounds, cell=UPRIGHT.line_cell)
			self.geometry.add(f"{name}-line-{side}", surface, Finish.MATTE_BLACK)
