"""Contracts between the parts of the hedge trimmer."""

from __future__ import annotations

from typing import NamedTuple

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector


class BowSection(NamedTuple):
	"""A place on the line of the bow with the axes of its cross section."""

	#: Point of the axis of the tube.
	point: Vector
	#: Unit direction of the line.
	heading: Vector
	#: Unit direction out of the arch, square to the line.
	outward: Vector
	#: Unit direction across the arch.
	across: Vector
	#: Length of the line up to here.
	reach: float


class Crest(NamedTuple):
	"""A point on the outside of the strap, seen in the section of the coil."""

	#: Distance from the middle of the coil.
	reach: float
	#: Height above the floor.
	height: float
	#: Outward normal, its part away from the middle of the coil.
	out_reach: float
	#: Outward normal, its part upward.
	out_height: float
