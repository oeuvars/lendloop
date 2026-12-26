"""Single burner camp stove."""

from __future__ import annotations

from geometry import Geometry

from .body import Body
from .burner import Burner
from .constants import CAMP_STOVE_SHOTS
from .feet import Feet
from .front import Front
from .igniter import Igniter
from .knob import Knob
from .lid import Lid
from .pan import Pan
from .prints import Prints
from .support import Support


class CampStove:
	"""Owns the assemblies and builds them from the table up."""

	shots = CAMP_STOVE_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		front = Front()
		lid = Lid(geometry)
		pan = Pan(geometry)
		self._feet = Feet(geometry)
		self._body = Body(geometry, front, pan, lid)
		self._pan = pan
		self._burner = Burner(geometry)
		self._igniter = Igniter(geometry)
		self._support = Support(geometry)
		self._lid = lid
		self._knob = Knob(geometry, front)
		self._prints = Prints(geometry, front)

	def build(self) -> None:
		self._feet.build()
		self._body.build()
		self._pan.build()
		self._burner.build()
		self._igniter.build()
		self._support.build()
		self._lid.build()
		self._knob.build()
		self._prints.build()
