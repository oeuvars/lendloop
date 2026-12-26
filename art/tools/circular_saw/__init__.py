"""Battery circular saw."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .arbor import Arbor
from .arm import Arm
from .blade import Blade
from .bracket import Bracket
from .constants import BATTERY_BLOCK, SAW_SHOTS, SHOE_SHEET
from .controls import Controls
from .fence import Fence
from .front_knob import FrontKnob
from .guard import BladeGuard
from .lower_guard import LowerGuard
from .moulding import Moulding
from .rating import Rating


class CircularSaw:
	"""Owns the parts and builds them from the shoe up."""

	shots = SAW_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._fittings = Fittings(geometry)
		self._moulding = Moulding(geometry)
		self._knob = FrontKnob(geometry)
		self._arm = Arm(geometry)
		self._bracket = Bracket(geometry)
		self._fence = Fence(geometry)
		self._arbor = Arbor(geometry)
		self._blade = Blade(geometry)
		self._guard = BladeGuard(geometry)
		self._lower_guard = LowerGuard(geometry)
		self._controls = Controls(geometry)
		self._rating = Rating(geometry)

	def build(self) -> None:
		self._fittings.shoe(SHOE_SHEET)
		self._fittings.battery(BATTERY_BLOCK)
		self._moulding.build()
		self._knob.build()
		self._arm.build(moulding=self._moulding.field())
		self._bracket.build()
		self._fence.build()
		self._arbor.build()
		self._blade.build()
		self._guard.build()
		self._lower_guard.build()
		self._controls.build(loop=self._moulding.loop())
		self._rating.build(skin=self._moulding.field())
