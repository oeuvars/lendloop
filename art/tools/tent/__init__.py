"""Dome tent with a flysheet on two crossing poles."""

from __future__ import annotations

from geometry import Geometry

from .arc import PoleArc
from .arch import DoorArch
from .canopy import Canopy
from .clips import Clips
from .constants import TENT_SHOTS
from .door import Door
from .feet import Feet
from .floor import Floor
from .flysheet import Flysheet
from .hood import Hood
from .pegs import Pegs
from .poles import Poles
from .sleeve import RepairSleeve


class Tent:
	"""Owns the assemblies and builds the tent from the groundsheet out, then what lies in front of it."""

	shots = TENT_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		arc = PoleArc()
		canopy = Canopy(arc)
		arch = DoorArch(arc, canopy)
		self._floor = Floor(geometry, arc, canopy)
		self._flysheet = Flysheet(geometry, arc, canopy, arch)
		self._door = Door(geometry, arch)
		self._hood = Hood(geometry, arch)
		self._poles = Poles(geometry, arc)
		self._clips = Clips(geometry, arc)
		self._feet = Feet(geometry, arc)
		self._pegs = Pegs(geometry)
		self._sleeve = RepairSleeve(geometry)

	def build(self) -> None:
		self._floor.build()
		self._flysheet.build()
		self._door.build()
		self._hood.build()
		self._poles.build()
		self._clips.build()
		self._feet.build()
		self._pegs.build()
		self._sleeve.build()
