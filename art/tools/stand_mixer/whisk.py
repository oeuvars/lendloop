"""The balloon whisk: four loops of wire that cross at the bottom and meet in a collar."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import RAIL, WHISK
from .stem import Stem


class Whisk:
	"""Stands on the crossing of its wires in the first dimple."""

	def __init__(self, geometry: Geometry, stem: Stem) -> None:
		self.geometry = geometry
		self._stem = stem

	def build(self) -> None:
		foot = Vector((WHISK.x, RAIL.middle_y, RAIL.floor + WHISK.wire))
		wires = Surface()
		for turn, crossing in zip(WHISK.turns_deg, WHISK.crossings):
			wires.merge(self._loop(foot, radians(turn), crossing))
		self.geometry.add("whisk-wires", wires, Finish.SATIN_STEEL)
		up = Vector((0.0, 0.0, 1.0))
		self._stem.build("whisk", foot=foot + up * WHISK.collar, end=foot.z + WHISK.height)

	def _loop(self, foot: Vector, turn: float, crossing: float) -> Surface:
		"""One wire from the collar down one side, across the bottom and up the other."""
		side = Vector((cos(turn), sin(turn), 0.0))
		up = Vector((0.0, 0.0, 1.0))
		bottom = WHISK.pear[2][0]

		def place(height: float, reach: float, way: float) -> Vector:
			# The loops that cross higher are lifted near the bottom only.
			lift = crossing * max(0.0, 1.0 - height / bottom)
			return foot + side * reach * way + up * (height + lift)

		points = [place(height, reach, 1.0) for height, reach in reversed(WHISK.pear)]
		points.append(foot + up * crossing)
		points += [place(height, reach, -1.0) for height, reach in WHISK.pear]
		headings = (points[1] - points[0], points[-1] - points[-2])
		sweeps = self.geometry.sweeps
		line = sweeps.line(points, headings=headings, spacing=WHISK.spacing)
		return sweeps.round(line, WHISK.wire, segments=WHISK.segments)
