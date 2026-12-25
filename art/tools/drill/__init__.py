"""Cordless drill."""

from __future__ import annotations

from geometry import Geometry

from .axis import Axis
from .barrel import Barrel
from .battery import Battery
from .chuck import Chuck
from .collar import Collar
from .constants import DRILL_SHOTS
from .discs import Discs
from .handle import Handle
from .trigger import Trigger


class Drill:
	"""Owns the assemblies and builds them around one bore."""

	shots = DRILL_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		axis = Axis()
		self._barrel = Barrel(geometry, axis)
		self._discs = Discs(geometry, axis)
		self._collar = Collar(geometry, axis)
		self._chuck = Chuck(geometry, axis)
		self._handle = Handle(geometry, axis)
		self._trigger = Trigger(geometry, axis)
		self._battery = Battery(geometry, axis)

	def build(self) -> None:
		self._barrel.build()
		self._discs.build()
		self._collar.build()
		self._chuck.build()
		self._handle.build()
		self._trigger.build()
		self._battery.build()
