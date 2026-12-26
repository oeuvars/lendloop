"""Electric hedge trimmer with a 50 cm blade and a 10 m lead."""

from __future__ import annotations

from geometry import Geometry

from .blade import Blade
from .bow import Bow
from .constants import TRIMMER_SHOTS
from .cord import Cord
from .guard import Guard
from .moulding import Moulding
from .pad import Pad
from .rail import Rail
from .rating import Rating
from .safety_bar import SafetyBar
from .strap import Strap
from .tag import Tag
from .trigger import Trigger


class HedgeTrimmer:
	"""Owns the parts and builds them from the blade back to the plug."""

	shots = TRIMMER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._blade = Blade(geometry)
		self._rail = Rail(geometry)
		self._moulding = Moulding(geometry)
		self._pad = Pad(geometry)
		self._trigger = Trigger(geometry)
		self._bow = Bow(geometry)
		self._bar = SafetyBar(geometry)
		self._guard = Guard(geometry)
		self._cord = Cord(geometry)
		self._strap = Strap(geometry)
		self._tag = Tag(geometry)
		self._rating = Rating(geometry)

	def build(self) -> None:
		self._blade.build()
		self._rail.build()
		self._moulding.build()
		self._pad.build(moulding=self._moulding.field())
		self._trigger.build()
		self._bow.build()
		self._bar.build(seat=self._bow.seat())
		self._guard.build(motor=self._moulding.motor())
		self._cord.build()
		self._tag.build(crest=self._strap.build(turns=self._cord.turns()))
		self._rating.build()
