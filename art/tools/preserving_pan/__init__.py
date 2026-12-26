"""Stainless steel preserving pan with a jam thermometer."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .axis import Axis
from .bail import Bail
from .clip import Clip
from .constants import PRESERVING_PAN_SHOTS
from .ears import Ears
from .litres import Litres
from .pan import Pan
from .thermometer import Thermometer


class PreservingPan:
	"""Owns the assemblies and builds them from the pan up to the clip."""

	shots = PRESERVING_PAN_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		axis = Axis()
		fittings = Fittings(geometry)
		self._pan = Pan(geometry, axis)
		self._ears = Ears(geometry, axis)
		self._bail = Bail(geometry, fittings)
		self._litres = Litres(geometry, axis)
		self._thermometer = Thermometer(geometry, axis)
		self._clip = Clip(geometry, axis)

	def build(self) -> None:
		self._pan.build()
		self._ears.build()
		self._bail.build()
		self._litres.build()
		self._thermometer.build()
		self._clip.build()
