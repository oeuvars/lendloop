"""Ratchet and sockets on a rail."""

from __future__ import annotations

from geometry import Geometry

from .constants import SOCKET_SHOTS
from .extension import Extension
from .handle import Handle
from .head import Head
from .rail import Rail
from .sockets import Sockets


class SocketSet:
	"""Owns the assemblies and builds them from the rail up."""

	shots = SOCKET_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._rail = Rail(geometry)
		self._sockets = Sockets(geometry)
		self._extension = Extension(geometry)
		self._head = Head(geometry)
		self._handle = Handle(geometry)

	def build(self) -> None:
		self._rail.build()
		self._sockets.build()
		self._extension.build()
		self._head.build()
		self._handle.build()
