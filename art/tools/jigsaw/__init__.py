"""Corded jigsaw."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .blades import Blades
from .body import Body
from .constants import JIGSAW_SHOTS, LEAD_RUN, TRIGGER
from .flank import Flank
from .guide import Guide
from .plunger import Plunger
from .shoe import Shoe
from .waist import Waist


class Jigsaw:
	"""Owns the assemblies and builds them from the shoe up."""

	shots = JIGSAW_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._shoe = Shoe(geometry)
		self._waist = Waist(geometry)
		self._body = Body(geometry)
		self._flank = Flank(geometry)
		self._blades = Blades(geometry)
		self._plunger = Plunger(geometry)
		self._guide = Guide(geometry)
		self._fittings = Fittings(geometry)

	def build(self) -> None:
		self._shoe.build()
		self._waist.build()
		self._body.build(span=self._flank.span, pockets=self._flank.pockets())
		self._flank.build()
		self._blades.build()
		self._plunger.build()
		self._guide.build()
		self._fittings.trigger(TRIGGER, bar=self._body.loop())
		self._fittings.lead(LEAD_RUN)
