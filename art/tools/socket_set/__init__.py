"""Ratchet with a row of sockets."""

from __future__ import annotations

from geometry import Geometry
from geometry.decals import Decals

from .axis import RatchetAxis
from .constants import SOCKET_SHOTS
from .handle import Handle
from .head import Head
from .sockets import Sockets


class SocketSet:
	"""Owns the assemblies and builds them in order."""

	shots = SOCKET_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		axis = RatchetAxis()
		self._sockets = Sockets(geometry)
		self._handle = Handle(geometry, axis)
		self._head = Head(geometry, axis, Decals())

	def build(self) -> None:
		self._sockets.build()
		self._handle.build()
		self._head.build()
