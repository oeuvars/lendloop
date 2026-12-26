"""The black end caps at the head of the fly."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import CAP, FLY, SIDES
from .stiles import Stiles


class Caps:
	"""On each fly stile the section of the stile grown, over its end."""

	def __init__(self, geometry: Geometry, stiles: Stiles) -> None:
		self.geometry = geometry
		self._stiles = stiles

	def build(self) -> None:
		for side, sign in SIDES.items():
			self.geometry.add(
				f"cap-{side}",
				self.geometry.slabs.build(
					self._stiles.frame(FLY, sign),
					self._stiles.outline(lap=CAP.lap),
					span=(FLY.head - CAP.cover, FLY.head + CAP.beyond),
					bevel=CAP.edges,
				),
				Finish.MATTE_BLACK,
			)
