"""The rubber pads under the stiles."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Pocket
from materials.types import Finish

from .constants import PAD, SIDES, STILE
from .slope import Slope


class Pads:
	"""Three grooved black blocks under each stile."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		for side, sign in SIDES.items():
			for number, along in enumerate(PAD.along, start=1):
				self._pad(f"pad-{number}-{side}", along, sign * STILE.middle)

	def _pad(self, name: str, along: float, across: float) -> None:
		length, width = PAD.size
		grooves = [
			Pocket(
				self.geometry.paths.box(
					(along + (index - (PAD.grooves - 1) / 2) * PAD.groove_pitch, across),
					(PAD.groove_width, width - 2 * PAD.edge - PAD.groove_width),
					PAD.groove_width / 2,
				),
				depth=PAD.groove_depth,
				lip=PAD.groove_lip,
			)
			for index in range(PAD.grooves)
		]
		under = STILE.depth / 2
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				# Its frame looks into the roof, so the grooved end face is the one on the tiles.
				self._slope.plan(facing=-1.0),
				self.geometry.paths.box((along, across), (length, width), PAD.corner),
				span=(under - PAD.sink, under + PAD.thickness),
				bevel=PAD.edge,
				end_pockets=grooves,
			),
			Finish.MATTE_BLACK,
		)
