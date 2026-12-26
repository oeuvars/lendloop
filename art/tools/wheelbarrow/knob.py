"""The orange quick release in the middle of the wheel."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import KnobSpec

from .constants import AXLE, BARROW_WHEEL, KNOB, SIDES


class Knob:
	"""A shared hand knob on the near plate, with a collar against the plate and a dished face."""

	def __init__(self, fittings: Fittings) -> None:
		self._fittings = fittings

	def build(self) -> None:
		out = Vector((0.0, SIDES["near"], 0.0))
		floor = KNOB.length - KNOB.dish_depth
		self._fittings.knob(
			KnobSpec(
				name="knob",
				start=tuple(Vector(BARROW_WHEEL.middle) + out * AXLE.plate_span[1]),
				heading=tuple(out),
				corners=(
					(-KNOB.sink, 0.0, 0),
					(-KNOB.sink, KNOB.collar_radius, 0),
					(KNOB.collar_length, KNOB.collar_radius, KNOB.collar_edge),
					(KNOB.collar_length, KNOB.radius, KNOB.edge),
					(KNOB.length, KNOB.radius, KNOB.edge),
					(KNOB.length, KNOB.dish_radius, KNOB.dish_edge),
					(floor, KNOB.dish_radius - KNOB.dish_depth, KNOB.dish_edge),
					(floor, 0.0, 0),
				),
				round_radius=KNOB.collar_radius,
			)
		)
