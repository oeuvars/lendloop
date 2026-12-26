"""Watering can of 10 litres with a long spout and a fine rose."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .axis import Axis
from .body import Body
from .constants import WATERING_CAN_SHOTS
from .face import Face
from .handle import Handle
from .rose import Rose
from .scale import Scale
from .shell import Shell
from .spout import Spout


class WateringCan:
	"""Owns the assemblies and builds the body first, then what leaves it."""

	shots = WATERING_CAN_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		shell = Shell()
		axis = Axis()
		fittings = Fittings(geometry)
		self._body = Body(geometry, shell)
		self._spout = Spout(geometry, fittings, shell, axis)
		self._rose = Rose(geometry, axis)
		self._face = Face(geometry, axis)
		self._handle = Handle(geometry, fittings, shell)
		self._scale = Scale(geometry, shell)

	def build(self) -> None:
		self._body.build()
		self._spout.build()
		self._rose.build()
		self._face.build()
		self._handle.build()
		self._scale.build()
