"""Pair of steel car ramps for two tonnes."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from geometry import Geometry

from .catch import Catch
from .constants import CAR_RAMPS_SHOTS, PLACES
from .parts import Parts
from .ramp import Ramp
from .rating import Rating


class CarRamps:
	"""Builds two equal ramps, the near one with the catch and the rating and the far one with the stud."""

	shots = CAR_RAMPS_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		parts = Parts(geometry)
		fittings = Fittings(geometry)
		self._ramp = Ramp(geometry, parts, fittings)
		self._catch = Catch(geometry, parts, fittings)
		self._rating = Rating(geometry)

	def build(self) -> None:
		origins = {side: Vector((x, y, 0.0)) for side, (x, y) in PLACES.items()}
		for side, origin in origins.items():
			self._ramp.build(side, origin)
		self._catch.lever("near", origins["near"])
		self._rating.build("near", origins["near"])
		self._catch.stud("far", origins["far"])
