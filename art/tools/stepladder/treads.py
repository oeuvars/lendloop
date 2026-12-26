"""The five treads, their end brackets and their mats."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Pocket
from materials.types import Finish

from .constants import FRONT_LEG, MAT, SIDES, STILE, TREAD
from .leans import Leans


class Treads:
	"""Level off-white boards on the climbing line, each held by two black brackets."""

	def __init__(self, geometry: Geometry, leans: Leans) -> None:
		self.geometry = geometry
		self._leans = leans

	def build(self) -> None:
		for number in range(1, TREAD.count + 1):
			self._board(number)
			for side, sign in SIDES.items():
				self._bracket(f"tread-end-{number}-{side}", number, sign)
			self._mat(number)

	def _middle(self, number: int) -> tuple[float, float]:
		"""Middle of a tread in the side view."""
		height = TREAD.middle(number)
		return self._leans.front.y(height) - TREAD.forward, height

	def _board(self, number: int) -> None:
		reach = FRONT_LEG.inner_face - TREAD.bracket + TREAD.sink
		self.geometry.add(
			f"tread-{number}",
			self.geometry.slabs.build(
				self._leans.side_view(),
				self.geometry.paths.box(self._middle(number), (TREAD.depth, TREAD.thickness), TREAD.ease),
				span=(-reach, reach),
				bevel=TREAD.end_edge,
			),
			Finish.OFF_WHITE_PLASTIC,
		)

	def _bracket(self, name: str, number: int, sign: float) -> None:
		size = (TREAD.depth + 2 * TREAD.lap, TREAD.thickness + 2 * TREAD.lap)
		# The crown of the stile covers the face, so the bracket never shows a gap against it.
		span = (FRONT_LEG.inner_face - TREAD.bracket, FRONT_LEG.inner_face + STILE.crown)
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				self._leans.side_view(outward=sign),
				self.geometry.paths.box(self._middle(number), size, TREAD.ease + TREAD.lap),
				span=span,
				bevel=TREAD.bracket_edge,
			),
			Finish.MATTE_BLACK,
		)

	def _mat(self, number: int) -> None:
		y, _ = self._middle(number)
		top = TREAD.top(number)
		grooves = [
			Pocket(
				self.geometry.paths.box(
					(0.0, y + (index - (MAT.grooves - 1) / 2) * MAT.groove_pitch), MAT.groove, MAT.groove[1] / 2
				),
				depth=MAT.groove_depth,
				lip=MAT.groove_lip,
			)
			for index in range(MAT.grooves)
		]
		self.geometry.add(
			f"mat-{number}",
			self.geometry.slabs.build(
				self._leans.plan(),
				self.geometry.paths.box((0.0, y), MAT.size, MAT.corner),
				span=(top - MAT.sink, top + MAT.proud),
				bevel=(MAT.foot_edge, MAT.edge),
				end_pockets=grooves,
			),
			Finish.MATTE_BLACK,
		)
