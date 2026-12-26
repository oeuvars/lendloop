"""The surface of the flysheet as a function, with its normals."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .arc import PoleArc
from .constants import CLOTH, PLAN, SIDES


class Canopy:
	"""Cloth stretched from ridge to ridge and drawn in between them.

	A place is a panel, a share u that runs from -1 on the ridge the panel starts at to 1 on
	the next, and the share tau of the pole arc.
	"""

	def __init__(self, arc: PoleArc) -> None:
		self._arc = arc
		self._order = tuple(SIDES)

	def point(self, panel: str, u: float, tau: float) -> tuple[Vector, Vector]:
		"""A point of the cloth and the outward normal there."""
		position, normal = self._sheet(panel, u, tau)
		near = (abs(u) - (1.0 - CLOTH.ridge)) / CLOTH.ridge
		if near <= 0.0:
			return position, normal
		# Toward a ridge the normal turns halfway to that of the neighbour, so that the two panels
		# meet in one soft edge.
		end = 1.0 if u > 0 else -1.0
		neighbour = self._order[(self._order.index(panel) + int(end)) % len(self._order)]
		shared = self._sheet(panel, end, tau)[1] + self._sheet(neighbour, -end, tau)[1]
		weight = near * near * (3.0 - 2.0 * near)
		return position, normal.lerp(shared.normalized(), weight).normalized()

	def _sheet(self, panel: str, u: float, tau: float) -> tuple[Vector, Vector]:
		side = SIDES[panel]
		along, outward = Vector((*side.along, 0.0)), Vector((*side.outward, 0.0))
		# A panel along X is as wide as the tent is long and stands half its depth from the middle.
		half_along, half_out = (
			(PLAN.half_length, PLAN.half_depth) if side.along[0] else (PLAN.half_depth, PLAN.half_length)
		)
		reach, height = self._arc.cloth(tau)
		run, climb = self._arc.cloth_heading(tau)
		share = reach / self._arc.corner
		drawn = run / self._arc.corner
		# The hollow closes with the panel toward the top, where there is no width left to draw in.
		hollow = PLAN.hollow * share * (2.0 - share)
		hollowing = PLAN.hollow * (2.0 - 2.0 * share) * drawn
		position = (
			along * (u * half_along * share)
			+ outward * (half_out * share - hollow * (1.0 - u * u))
			+ Vector((0.0, 0.0, height))
		)
		across = along * (half_along * share) + outward * (2.0 * u * hollow)
		upward = (
			along * (u * half_along * drawn)
			+ outward * (half_out * drawn - hollowing * (1.0 - u * u))
			+ Vector((0.0, 0.0, climb))
		)
		return position, across.cross(upward).normalized()
