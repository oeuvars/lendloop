"""The cutting iron and the chip breaker screwed onto it."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import IRON
from .slope import Slope


class Iron:
	"""Two sheets of steel that lie on the frog."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		self._blade()
		self._breaker()

	def _blade(self) -> None:
		low, high = IRON.span
		cut, upper = IRON.cut_corner, IRON.corner
		outline = self.geometry.paths.box(
			((low + high) / 2, 0.0), (high - low, IRON.width), (cut, upper, upper, cut)
		)
		surface = self.geometry.slabs.build(
			self._slope.face, outline, span=(0.0, IRON.thickness), bevel=IRON.edge
		)
		self.geometry.add("iron", surface, Finish.SATIN_STEEL)

	def _breaker(self) -> None:
		half = IRON.width / 2
		surface = self.geometry.slabs.build(
			self._slope.side,
			self.geometry.paths.rounded(list(IRON.breaker)),
			span=(-half, half),
			bevel=IRON.breaker_edge,
		)
		self.geometry.add("breaker", surface, Finish.SATIN_STEEL)
