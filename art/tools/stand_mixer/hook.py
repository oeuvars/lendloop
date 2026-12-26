"""The dough hook: a round rod bent to an S, with a rounded tip."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, PathPoint, Station
from materials.types import Finish

from .constants import HOOK, RAIL
from .stem import Stem


class Hook:
	"""Stands on the lower bend of its S in the third dimple."""

	def __init__(self, geometry: Geometry, stem: Stem) -> None:
		self.geometry = geometry
		self._stem = stem

	def build(self) -> None:
		foot = Vector((HOOK.x, RAIL.middle_y, RAIL.floor + HOOK.sink))
		points = [foot + Vector((x, 0.0, height)) for x, height in HOOK.points]
		across, rise = HOOK.tip_heading
		sweeps = self.geometry.sweeps
		line = sweeps.line(
			points, headings=(Vector((0.0, 0.0, -1.0)), Vector((across, 0.0, rise))), spacing=HOOK.spacing
		)
		rod = sweeps.round(line, HOOK.radius, segments=HOOK.segments)
		rod.merge(self._tip(line[-1]))
		self.geometry.add("hook", rod, Finish.SATIN_ALUMINIUM)
		up = Vector((0.0, 0.0, 1.0))
		self._stem.build("hook", foot=foot + up * HOOK.collar, end=foot.z + HOOK.height)

	def _tip(self, end: Station) -> Surface:
		"""Half a ball on the end of the rod."""
		side = end.heading.orthogonal().normalized()
		axis = Frame(end.point, end.heading, side, end.heading.cross(side))
		angles = [pi / 2 * step / HOOK.tip_steps for step in range(HOOK.tip_steps + 1)]
		profile = [
			PathPoint(HOOK.radius * sin(angle), HOOK.radius * cos(angle), sin(angle), cos(angle)) for angle in angles
		]
		# The last point lies on the axis, which closes the ball.
		profile[-1] = PathPoint(HOOK.radius, 0.0, 1.0, 0.0)
		return self.geometry.lathes.build(axis, profile, segments=HOOK.segments)
