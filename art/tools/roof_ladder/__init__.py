"""Roof ladder with a ridge hook."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .constants import ROOF_LADDER_SHOTS
from .hook import Hook
from .marks import Marks
from .pads import Pads
from .slope import Slope
from .stiles import Stiles
from .treads import Treads
from .wheels import Wheels


class RoofLadder:
	"""Owns the assemblies and builds them from the ladder up to the hook."""

	shots = ROOF_LADDER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		slope = Slope()
		fittings = Fittings(geometry)
		self._stiles = Stiles(geometry, slope)
		self._treads = Treads(geometry, slope)
		self._pads = Pads(geometry, slope)
		self._marks = Marks(geometry, fittings, slope, self._stiles)
		self._wheels = Wheels(geometry, fittings, slope)
		self._hook = Hook(geometry, fittings, slope)

	def build(self) -> None:
		self._stiles.build()
		self._treads.build()
		self._pads.build()
		self._marks.build()
		self._wheels.build()
		self._hook.build()
