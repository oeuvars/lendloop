"""The two stiles and the black caps on their ends."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import CAP, SIDES, STILE
from .slope import Slope


class Stiles:
	"""Box sections with softly crowned broad faces, capped at both ends."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._length(
				f"stile-{side}", sign, self.outline(), (0.0, STILE.length), STILE.end_edge, Finish.SATIN_ALUMINIUM
			)
			capped = self.outline(lap=CAP.lap)
			foot = (-CAP.beyond, CAP.cover)
			head = (STILE.length - CAP.cover, STILE.length + CAP.beyond)
			self._length(f"cap-foot-{side}", sign, capped, foot, CAP.edges[::-1], Finish.MATTE_BLACK)
			self._length(f"cap-head-{side}", sign, capped, head, CAP.edges, Finish.MATTE_BLACK)

	def _length(
		self,
		name: str,
		sign: float,
		outline: list[PathPoint],
		span: tuple[float, float],
		bevel: float | tuple[float, float],
		finish: Finish,
	) -> None:
		frame = self.frame(sign)
		self.geometry.add(name, self.geometry.slabs.build(frame, outline, span=span, bevel=bevel), finish)

	def frame(self, sign: float) -> Frame:
		"""The frame in which the section of the stile on that side is drawn."""
		return self._slope.section(across=sign * STILE.middle)

	def outline(self, *, lap: float = 0.0) -> list[PathPoint]:
		"""The section of a stile: a rounded rectangle whose broad faces swell toward their middles.

		lap grows it by that much on every side, with concentric corners.
		"""
		paths = self.geometry.paths
		plain = paths.densified(paths.box((0.0, 0.0), (STILE.depth, STILE.thickness), STILE.corner), STILE.spacing)
		crowned = paths.crowned(plain, half=STILE.depth / 2, face=STILE.thickness / 2, rise=STILE.crown)
		return [PathPoint(x + nx * lap, y + ny * lap, nx, ny) for x, y, nx, ny in crowned]
