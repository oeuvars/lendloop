"""The black tray that the body stands on and the plinth seen in the gap above it."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.types import Bounds, Field
from materials.types import Finish

from .constants import FOOT


class Foot:
	"""Two meshed fields: the tray and, inside its outline, the plinth."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._tray()
		self._plinth()

	def _tray(self) -> None:
		fields = self.geometry.fields
		outline = fields.outline(list(FOOT.outline))
		bottom, top = FOOT.span

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(outline(x, y), np.maximum(bottom - z, z - top), FOOT.edge)

		self._add("foot-tray", distance, FOOT.span)

	def _plinth(self) -> None:
		fields = self.geometry.fields
		long, half, corner = FOOT.plinth
		corners = [(-long, -half, corner), (long, -half, corner), (long, half, corner), (-long, half, corner)]
		outline = fields.outline(corners)
		bottom, top = FOOT.plinth_span

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(outline(x, y), np.maximum(bottom - z, z - top), FOOT.cell * 2)

		self._add("foot-plinth", distance, FOOT.plinth_span)

	def _add(self, name: str, field: Field, span: tuple[float, float]) -> None:
		xs = [x for x, _, _ in FOOT.outline]
		ys = [y for _, y, _ in FOOT.outline]
		bounds: Bounds = ((min(xs), min(ys), span[0]), (max(xs), max(ys), span[1]))
		surface = self.geometry.solids.mesh(field, bounds, cell=FOOT.cell)
		self.geometry.add(name, surface, Finish.TURNED_BLACK)
