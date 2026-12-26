"""Trolley jack for two tonnes, with a long handle."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .arm import Arm
from .constants import TROLLEY_JACK_SHOTS
from .frames import Frames
from .handle import Handle
from .plates import Plates
from .rating import Rating
from .rods import Rods
from .running_gear import RunningGear
from .saddle import Saddle
from .turning import Turning


class TrolleyJack:
	"""Owns the assemblies and builds them from the wheels up."""

	shots = TROLLEY_JACK_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		frames = Frames()
		turning = Turning(geometry)
		fittings = Fittings(geometry)
		self._running_gear = RunningGear(geometry, fittings, frames, turning)
		self._plates = Plates(geometry, frames)
		self._rods = Rods(fittings, frames, turning)
		self._arm = Arm(geometry, frames, turning)
		self._saddle = Saddle(frames, turning)
		self._handle = Handle(fittings, frames, turning)
		self._rating = Rating(geometry, frames)

	def build(self) -> None:
		self._running_gear.build()
		self._plates.build()
		self._rods.build()
		self._arm.build()
		self._saddle.build()
		self._handle.build()
		self._rating.build()
