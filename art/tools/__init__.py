"""Registry of the models that can be rendered."""

from __future__ import annotations

from .drill import Drill
from .sander import Sander
from .socket_set import SocketSet
from .tape_measure import TapeMeasure
from .torch import Torch


class Workbench:
	"""Looks up a model class by name.

	A model class has a shots mapping, takes a Geometry and has a build method.
	"""

	def names(self) -> list[str]:
		return list(self._models())

	def model(self, name: str) -> type:
		return self._models()[name]

	def _models(self) -> dict[str, type]:
		return {"drill": Drill, "sander": Sander, "socket-set": SocketSet, "tape-measure": TapeMeasure, "torch": Torch}
