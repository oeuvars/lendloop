"""Hand crank pasta machine with a table clamp."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .base import Base
from .cheeks import Cheeks
from .clamp import Clamp
from .constants import PASTA_MACHINE_SHOTS
from .crank import Crank
from .cutter import Cutter
from .dial import Dial
from .hood import Hood
from .housing import Housing
from .profiles import Profiles
from .rollers import Rollers
from .screw import ClampScrew


class PastaMachine:
	"""Owns the assemblies and builds them from the base up."""

	shots = PASTA_MACHINE_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		profiles = Profiles(geometry)
		self._base = Base(geometry)
		self._cheeks = Cheeks(geometry, profiles, Fittings(geometry))
		self._housing = Housing(geometry, profiles)
		self._rollers = Rollers(geometry, profiles)
		self._cutter = Cutter(geometry, profiles)
		self._hood = Hood(geometry, profiles)
		self._dial = Dial(geometry, profiles)
		self._crank = Crank(geometry, profiles)
		self._clamp = Clamp(geometry)
		self._screw = ClampScrew(geometry, profiles)

	def build(self) -> None:
		self._base.build()
		self._cheeks.build()
		self._housing.build()
		self._rollers.build()
		self._cutter.build()
		self._hood.build()
		self._dial.build()
		self._crank.build()
		self._clamp.build()
		self._screw.build()
