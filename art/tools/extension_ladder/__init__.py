"""Two section extension ladder."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .boots import Boots
from .caps import Caps
from .catch import Catch
from .constants import EXTENSION_LADDER_SHOTS
from .guides import Guides
from .rungs import Rungs
from .scale import Scale
from .screws import Screws
from .stiles import Stiles


class ExtensionLadder:
	"""Owns the assemblies and builds both sections."""

	shots = EXTENSION_LADDER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._stiles = Stiles(geometry)
		self._rungs = Rungs(geometry)
		self._screws = Screws(Fittings(geometry))
		self._boots = Boots(geometry, self._stiles)
		self._caps = Caps(geometry, self._stiles)
		self._guides = Guides(geometry)
		self._catch = Catch(geometry)
		self._scale = Scale(geometry, self._stiles)

	def build(self) -> None:
		self._stiles.build()
		self._rungs.build()
		self._screws.build()
		self._boots.build()
		self._caps.build()
		self._guides.build()
		self._catch.build()
		self._scale.build()
