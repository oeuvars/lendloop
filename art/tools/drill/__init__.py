"""Cordless drill."""

from __future__ import annotations

from geometry import Geometry

from .battery import Battery
from .chuck import Chuck
from .collar import Collar
from .constants import DRILL_SHOTS
from .controls import Controls
from .handle import Handle
from .housing import Housing


class Drill:
	"""Owns the assemblies and builds them in order."""

	shots = DRILL_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._controls = Controls(geometry)
		self._housing = Housing(geometry)
		self._collar = Collar(geometry)
		self._chuck = Chuck(geometry)
		self._handle = Handle(geometry)
		self._battery = Battery(geometry)

	def build(self) -> None:
		self._housing.build(recesses=self._controls.recesses())
		self._controls.build()
		self._collar.build()
		self._chuck.build()
		self._handle.build()
		self._battery.build()
