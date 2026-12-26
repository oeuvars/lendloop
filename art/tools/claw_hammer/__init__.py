"""16 oz claw hammer with a wooden handle."""

from __future__ import annotations

from geometry import Geometry

from .constants import HAMMER_SHOTS
from .handle import Handle
from .head import Head
from .section import Section
from .stamp import Stamp
from .wedge import Wedge


class ClawHammer:
	"""Owns the parts and builds them from the handle up."""

	shots = HAMMER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		section = Section()
		self._handle = Handle(geometry, section)
		self._wedge = Wedge(geometry)
		self._head = Head(geometry, section)
		self._stamp = Stamp(geometry)

	def build(self) -> None:
		self._handle.build()
		self._wedge.build()
		self._head.build()
		self._stamp.build()
