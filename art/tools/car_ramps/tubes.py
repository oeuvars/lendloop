"""The cross tubes and the button heads on their ends."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import RivetSpec
from materials.types import Finish

from .constants import RAMP, SIDES, TUBES
from .parts import Parts


class Tubes:
	"""Each tube runs from plate to plate under the deck."""

	def __init__(self, parts: Parts, fittings: Fittings) -> None:
		self._parts = parts
		self._fittings = fittings

	def build(self, name: str, origin: Vector) -> None:
		face = RAMP.inner + RAMP.wall
		for index, (x, z) in enumerate(TUBES.places):
			at = origin + Vector((x, 0.0, z))
			self._parts.cylinder(
				f"{name}-tube-{index}",
				self._parts.across(at, SIDES["far"]),
				span=(-face + RAMP.wall / 2, face - RAMP.wall / 2),
				radius=TUBES.radius,
				edge=0.0,
				finish=Finish.SATIN_STEEL,
			)
			for side, sign in SIDES.items():
				seat = origin + Vector((x, sign * face, z))
				head = f"{name}-tube-{index}-head-{side}"
				self._fittings.rivet(RivetSpec(head, tuple(seat), (0.0, sign, 0.0), TUBES.head_radius))
