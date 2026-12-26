"""One ramp without what tells the pair apart."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from geometry import Geometry

from .deck import Deck
from .ends import Ends
from .parts import Parts
from .profile import DeckProfile
from .sides import Sides
from .tubes import Tubes


class Ramp:
	"""Owns what every ramp has and builds it with its low end at a place."""

	def __init__(self, geometry: Geometry, parts: Parts, fittings: Fittings) -> None:
		self._sides = Sides(geometry, parts)
		self._deck = Deck(geometry, DeckProfile())
		self._tubes = Tubes(parts, fittings)
		self._ends = Ends(geometry, parts)

	def build(self, name: str, origin: Vector) -> None:
		self._sides.build(name, origin)
		self._deck.build(name, origin)
		self._tubes.build(name, origin)
		self._ends.build(name, origin)
