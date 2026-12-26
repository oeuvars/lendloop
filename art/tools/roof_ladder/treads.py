"""The seven treads and the black brackets at their ends."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Pocket
from materials.types import Finish

from .constants import SIDES, STILE, STRIP, TREAD
from .slope import Slope


class Treads:
	"""Flat off-white boards in the plane of the ladder, each held by two black brackets."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		for number in range(1, TREAD.count + 1):
			self._board(number)
			self._strip(number)
			for side, sign in SIDES.items():
				self._bracket(f"tread-end-{number}-{side}", number, sign)

	def _board(self, number: int) -> None:
		reach = STILE.inner_face - TREAD.bracket + TREAD.sink
		self.geometry.add(
			f"tread-{number}",
			self.geometry.slabs.build(
				self._slope.side_view(facing=1.0),
				self.geometry.paths.box((TREAD.along(number), TREAD.level), TREAD.size, TREAD.ease),
				span=(-reach, reach),
				bevel=TREAD.end_edge,
			),
			Finish.OFF_WHITE_PLASTIC,
		)

	def _strip(self, number: int) -> None:
		along = TREAD.along(number)
		top = TREAD.level + TREAD.size[1] / 2
		width = STRIP.size[1]
		grooves = [
			Pocket(
				self.geometry.paths.box(
					(along + (index - (STRIP.grooves - 1) / 2) * STRIP.groove_pitch, 0.0),
					(STRIP.groove_width, width - STRIP.corner * 2),
					STRIP.groove_width / 2,
				),
				depth=STRIP.groove_depth,
				lip=STRIP.groove_lip,
			)
			for index in range(STRIP.grooves)
		]
		self.geometry.add(
			f"strip-{number}",
			self.geometry.slabs.build(
				self._slope.plan(),
				self.geometry.paths.box((along, 0.0), STRIP.size, STRIP.corner),
				span=(top - STRIP.sink, top + STRIP.proud),
				bevel=(STRIP.foot_edge, STRIP.edge),
				end_pockets=grooves,
			),
			Finish.MATTE_BLACK,
		)

	def _bracket(self, name: str, number: int, sign: float) -> None:
		length, height = TREAD.size
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				self._slope.side_view(facing=sign),
				self.geometry.paths.box(
					(TREAD.along(number), TREAD.level),
					(length + 2 * TREAD.lap, height + 2 * TREAD.lap),
					TREAD.ease + TREAD.lap,
				),
				# The crown of the stile covers the face, so the bracket never shows a gap against it.
				span=(STILE.inner_face - TREAD.bracket, STILE.inner_face + STILE.crown),
				bevel=TREAD.bracket_edge,
			),
			Finish.MATTE_BLACK,
		)
