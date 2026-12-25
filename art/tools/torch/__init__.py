"""Hand torch for two cells."""

from __future__ import annotations

from geometry import Geometry

from .axis import Axis
from .bulb import Bulb
from .constants import TORCH_SHOTS
from .head import Head
from .lens import Lens
from .plate import Plate
from .reflector import Reflector
from .tube import Tube


class Torch:
	"""Owns the assemblies and builds them around one axis."""

	shots = TORCH_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		axis = Axis()
		self._head = Head(geometry, axis)
		self._lens = Lens(geometry, axis)
		self._reflector = Reflector(geometry, axis)
		self._bulb = Bulb(geometry, axis)
		self._tube = Tube(geometry, axis)
		self._plate = Plate(geometry, axis)

	def build(self) -> None:
		self._head.build()
		self._lens.build()
		self._reflector.build()
		self._bulb.build()
		self._tube.build()
		self._plate.build()
