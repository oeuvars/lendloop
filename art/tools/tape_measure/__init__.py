"""Pocket tape measure with its blade drawn out."""

from __future__ import annotations

from geometry import Geometry
from geometry.decals import Decals

from .bend import Bend
from .blade import Blade
from .case import Case
from .constants import TAPE_SHOTS
from .disc import Disc
from .hook import Hook
from .lock import Lock
from .mouth import Mouth
from .section import BladeSection


class TapeMeasure:
	"""Owns the assemblies and builds them in order."""

	shots = TAPE_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		section = BladeSection()
		self._case = Case(geometry)
		self._disc = Disc(geometry)
		self._lock = Lock(geometry, Bend(geometry.slicer))
		self._mouth = Mouth(geometry, section)
		self._blade = Blade(geometry, section, Decals(geometry.slicer))
		self._hook = Hook(geometry, section)

	def build(self) -> None:
		self._case.build(front_recesses=[self._disc.recess()])
		self._disc.build()
		self._lock.build()
		self._mouth.build()
		self._blade.build()
		self._hook.build()
