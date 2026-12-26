"""The bail and its grip."""

from __future__ import annotations

from math import ceil, cos, pi, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import GripSpec
from geometry import Geometry
from materials.types import Finish

from .constants import BAIL


class Bail:
	"""One steel rod from lug to lug in a plane that leans back, with a black grip at the top of its arch."""

	def __init__(self, geometry: Geometry, fittings: Fittings) -> None:
		self.geometry = geometry
		self._fittings = fittings
		#: Unit vector from the pivots to the top of the arch.
		self._lean = Vector((0.0, cos(radians(BAIL.lean_deg)), sin(radians(BAIL.lean_deg))))

	def build(self) -> None:
		corners = [(self._point(across, away), bend) for across, away, bend in self._line()]
		line = self.geometry.bends.line(corners, spacing=BAIL.spacing)
		self.geometry.add("bail-rod", self.geometry.sweeps.round(line, BAIL.radius), Finish.SATIN_STEEL)
		length, radius = BAIL.grip
		start = self._point(-length / 2, self._top() - BAIL.grip_drop)
		self._fittings.grip(
			GripSpec("bail-grip", tuple(start), (1.0, 0.0, 0.0), length, radius, BAIL.grooves, free_end=False)
		)

	def _top(self) -> float:
		"""How far the top of the arch lies from the line of the pivots."""
		turn = radians(BAIL.shoulder_deg)
		return BAIL.bend + BAIL.shoulder * sin(turn) + self._crown() * (1 - sin(turn))

	def _crown(self) -> float:
		"""Radius of the top of the arch, which puts its middle over the axis."""
		turn = radians(BAIL.shoulder_deg)
		return (BAIL.reach - BAIL.shoulder * (1 - cos(turn))) / cos(turn)

	def _point(self, across: float, away: float) -> Vector:
		"""A point of the plane of the bail: across the pan and away from the line of the pivots."""
		return Vector((across, 0.0, BAIL.height)) + self._lean * away

	def _line(self) -> list[tuple[float, float, float]]:
		"""Corners of the rod as (across, away, bend radius), from the end in the left lug to the other.

		The arch is a shoulder, a wide crown and a shoulder, each leaving the last on its tangent, so it reads
		as one line that stays lower than a half circle would.
		"""
		shoulder_turn = radians(BAIL.shoulder_deg)
		crown = self._crown()
		arcs = ((BAIL.shoulder, shoulder_turn), (crown, pi - 2 * shoulder_turn), (BAIL.shoulder, shoulder_turn))
		across, away, heading = -BAIL.reach, BAIL.bend, pi / 2
		corners = [(-BAIL.end, 0.0, 0.0), (across, 0.0, BAIL.bend)]
		for radius, sweep in arcs:
			bends = ceil(sweep / radians(BAIL.largest_bend_deg))
			turn = sweep / bends
			# What a bend takes of the line on both sides of its corner.
			reach = radius * tan(turn / 2)
			for _ in range(bends):
				across, away = across + cos(heading) * reach, away + sin(heading) * reach
				corners.append((across, away, radius))
				heading -= turn
				across += cos(heading) * (reach + BAIL.joint)
				away += sin(heading) * (reach + BAIL.joint)
		corners += [(across, 0.0, BAIL.bend), (BAIL.end, 0.0, 0.0)]
		return corners
