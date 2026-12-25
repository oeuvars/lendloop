"""Third sheet orbital sander."""

from __future__ import annotations

from geometry import Geometry

from .abrasive import Abrasive
from .body import Body
from .clamp import Clamp
from .constants import SANDER_SHOTS
from .grip import Grip
from .pad import Pad
from .port import Port
from .switch import Switch


class Sander:
	"""Owns the assemblies and builds them from the sheet up."""

	shots = SANDER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._abrasive = Abrasive(geometry)
		self._pad = Pad(geometry)
		self._clamp = Clamp(geometry)
		self._body = Body(geometry)
		self._grip = Grip()
		self._switch = Switch(geometry)
		self._port = Port(geometry)

	def build(self) -> None:
		self._abrasive.build()
		self._pad.build()
		self._clamp.build()
		self._body.build(top=self._grip.top(), windows=[self._switch.window()])
		self._switch.build()
		self._port.build()
