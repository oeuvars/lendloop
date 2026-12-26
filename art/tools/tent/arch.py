"""The line of the door on the front panel."""

from __future__ import annotations

from bisect import bisect_right
from itertools import accumulate
from math import cos, hypot, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .arc import PoleArc
from .canopy import Canopy
from .constants import CLOTH, DOOR, PLAN


class DoorArch:
	"""An arch as one sees it from the front, laid onto the hollow cloth.

	A place on it is a share of its length, 0 at the left foot and 1 at the right one.
	"""

	def __init__(self, arc: PoleArc, canopy: Canopy) -> None:
		self._arc = arc
		self._canopy = canopy
		self._line = [self._traced(pi * (1.0 - step / DOOR.trace)) for step in range(DOOR.trace + 1)]
		lengths = (hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(self._line, self._line[1:]))
		self._reaches = list(accumulate(lengths, initial=0.0))

	def at(self, share: float) -> tuple[float, float]:
		"""A point of the arch as (X, Z)."""
		reach = share * self._reaches[-1]
		index = max(0, min(bisect_right(self._reaches, reach) - 1, len(self._line) - 2))
		start, end = self._line[index], self._line[index + 1]
		part = (reach - self._reaches[index]) / (self._reaches[index + 1] - self._reaches[index])
		return start[0] + (end[0] - start[0]) * part, start[1] + (end[1] - start[1]) * part

	def place(self, x: float, z: float) -> tuple[float, float]:
		"""The place (u, tau) of the front panel that lies at X and height Z."""
		tau = self._arc.tau_at(z)
		width = PLAN.half_length * self._arc.cloth(tau)[0] / self._arc.corner
		return x / width, tau

	def on_cloth(self, x: float, z: float, *, lift: float) -> Vector:
		"""The point at X and height Z of the front panel, raised along its normal."""
		position, normal = self._canopy.point("front", *self.place(x, z))
		return position + normal * lift

	def _traced(self, angle: float) -> tuple[float, float]:
		power = 2.0 / DOOR.squareness
		x = DOOR.half_width * abs(cos(angle)) ** power * (1.0 if cos(angle) > 0 else -1.0)
		return DOOR.middle + x, CLOTH.hem + (DOOR.height - CLOTH.hem) * abs(sin(angle)) ** power
