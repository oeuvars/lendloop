"""Bench plane."""

from __future__ import annotations

from geometry import Geometry

from .body import Body
from .cam import CamLever
from .constants import PLANE_SHOTS
from .frog import Frog
from .iron import Iron
from .knob import Knob
from .lever_cap import LeverCap
from .side_lever import SideLever
from .slope import Slope
from .sole import Sole
from .stamp import Stamp
from .tote import Tote
from .wheel import DepthWheel


class HandPlane:
	"""Owns the parts and builds them from the sole up."""

	shots = PLANE_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		slope = Slope()
		self._sole = Sole(geometry)
		self._body = Body(geometry)
		self._frog = Frog(geometry)
		self._iron = Iron(geometry, slope)
		self._side_lever = SideLever(geometry, slope)
		self._wheel = DepthWheel(geometry, slope)
		self._cap = LeverCap(geometry, slope)
		self._cam = CamLever(geometry, slope)
		self._tote = Tote(geometry)
		self._knob = Knob(geometry)
		self._stamp = Stamp(geometry)

	def build(self) -> None:
		self._sole.build()
		self._body.build()
		self._frog.build()
		self._iron.build()
		self._side_lever.build()
		self._wheel.build()
		self._cap.build()
		self._cam.build()
		self._tote.build()
		self._knob.build()
		self._stamp.build()
