"""Steel pocket tape."""

from __future__ import annotations

from geometry import Geometry
from geometry.decals import Decals

from .blade import Blade
from .case import Case
from .clip import Clip
from .constants import TAPE_SHOTS
from .dial import Dial
from .hook import Hook
from .lock import Lock
from .mouth import Mouth
from .section import BladeSection


class TapeMeasure:
	"""Owns the assemblies and builds them in order."""

	shots = TAPE_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		decals = Decals()
		section = BladeSection()
		self._case = Case(geometry)
		self._dial = Dial(geometry)
		self._lock = Lock(geometry, decals)
		self._clip = Clip(geometry)
		self._mouth = Mouth(geometry, section)
		self._blade = Blade(geometry, section, decals)
		self._hook = Hook(geometry, section)

	def build(self) -> None:
		self._case.build(front_recesses=[self._dial.recess(), self._lock.recess()])
		self._dial.build()
		self._lock.build()
		self._clip.build()
		self._mouth.build()
		self._blade.build()
		self._hook.build()
