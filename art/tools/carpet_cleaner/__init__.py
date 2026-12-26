"""Upright carpet cleaner with its two tanks and its brush under a clear nozzle."""

from __future__ import annotations

from fittings import Fittings
from geometry import Geometry

from .brush import Brush
from .cap import Cap
from .clean_tank import CleanTank
from .constants import CARPET_CLEANER_SHOTS
from .dirty_tank import DirtyTank
from .handle import Handle
from .head import Head
from .joint import Joint
from .lean import Lean
from .nozzle import Nozzle
from .prisms import Prisms
from .shells import Shells
from .tanks import Tanks
from .upright import Upright
from .wheels import Wheels


class CarpetCleaner:
	"""Owns the parts and builds them from the floor up."""

	shots = CARPET_CLEANER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		fittings = Fittings(geometry)
		lean = Lean()
		prisms = Prisms(geometry)
		shells = Shells(geometry)
		tanks = Tanks(geometry)
		joint = Joint(geometry)
		self._head = Head(geometry, prisms, joint)
		self._nozzle = Nozzle(geometry, prisms, shells)
		self._brush = Brush(geometry)
		self._wheels = Wheels(geometry, fittings)
		self._joint = joint
		self._upright = Upright(geometry, fittings, lean, prisms, joint)
		self._dirty_tank = DirtyTank(geometry, lean, prisms, shells, tanks)
		self._clean_tank = CleanTank(geometry, lean, shells, tanks)
		self._cap = Cap(geometry, lean)
		self._handle = Handle(geometry, fittings, lean, prisms)

	def build(self) -> None:
		self._head.build()
		self._nozzle.build()
		self._brush.build()
		self._wheels.build()
		self._joint.build()
		self._upright.build()
		self._dirty_tank.build()
		self._clean_tank.build()
		self._cap.build()
		self._handle.build()
