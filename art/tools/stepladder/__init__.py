"""Five tread aluminium stepladder."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .boots import Boots
from .braces import Braces
from .cap import Cap
from .constants import STEPLADDER_SHOTS
from .leans import Leans
from .scale import Scale
from .spreaders import Spreaders
from .stiles import Stiles
from .treads import Treads


class Stepladder:
	"""Owns the assemblies and builds them from the floor up."""

	shots = STEPLADDER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		leans = Leans()
		self._stiles = Stiles(geometry, leans)
		self._boots = Boots(geometry, leans, self._stiles)
		self._treads = Treads(geometry, leans)
		self._scale = Scale(geometry, Fittings(geometry), leans)
		self._braces = Braces(geometry, leans)
		self._spreaders = Spreaders(geometry, leans)
		self._cap = Cap(geometry, leans)

	def build(self) -> None:
		self._boots.build()
		self._stiles.build()
		self._treads.build()
		self._scale.build()
		self._braces.build()
		self._spreaders.build()
		self._cap.build()
