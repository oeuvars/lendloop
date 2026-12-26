"""Wheelbarrow with a pressed tray and a tyre that holds air."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .axle import Axle
from .constants import BARROW_WHEEL, WHEELBARROW_SHOTS
from .grips import Grips
from .knob import Knob
from .marks import Marks
from .runs import FrameRuns
from .shape import TrayShape
from .stays import Stays
from .tray import Tray
from .tubes import Tubes


class Wheelbarrow:
	"""Owns the assemblies and builds them from the wheel back to the grips."""

	shots = WHEELBARROW_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		shape = TrayShape()
		runs = FrameRuns()
		self._fittings = Fittings(geometry)
		self._axle = Axle(geometry)
		self._knob = Knob(self._fittings)
		self._tubes = Tubes(geometry, runs)
		self._tray = Tray(geometry, shape)
		self._grips = Grips(self._fittings, runs)
		self._stays = Stays(geometry, self._fittings, shape, runs)
		self._marks = Marks(geometry, shape)

	def build(self) -> None:
		self._fittings.wheel(BARROW_WHEEL)
		self._axle.build()
		self._knob.build()
		self._tubes.build()
		self._tray.build()
		self._stays.build()
		self._grips.build()
		self._marks.build()
