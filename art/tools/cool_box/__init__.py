"""Cool box of 30 litres with two ice packs."""

from __future__ import annotations

from geometry import Geometry

from .case import Case
from .constants import COOL_BOX_SHOTS
from .drain import Drain
from .handle import Handle
from .ice import IcePacks
from .latch import Latch
from .lid import Lid
from .rating import Rating
from .walls import Walls


class CoolBox:
	"""Owns the assemblies and builds the box first, then what sits on it and what leans on it."""

	shots = COOL_BOX_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		walls = Walls()
		self._case = Case(geometry)
		self._lid = Lid(geometry)
		self._handle = Handle(geometry)
		self._latch = Latch(geometry)
		self._drain = Drain(geometry, walls)
		self._rating = Rating(geometry, walls)
		self._packs = IcePacks(geometry)

	def build(self) -> None:
		self._case.build()
		self._lid.build()
		self._handle.build()
		self._latch.build()
		self._drain.build()
		self._rating.build()
		self._packs.build()
