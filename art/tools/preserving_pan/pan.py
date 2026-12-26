"""The turned body of brushed stainless steel with its pouring lip."""

from __future__ import annotations

from math import ceil, cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Corner
from materials.types import Finish

from .axis import Axis
from .constants import LIP, PAN


class Pan:
	"""One closed profile from the middle of the base outside to the middle of the floor inside, turned round.

	It is turned here and not on the lathe, because the lip bends the rim and the wall out of the round.
	"""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis

	def build(self) -> None:
		profile = self._profile()
		surface = Surface(crease_deg=TESSELLATION.crease_deg)
		segments = TESSELLATION.lathe_segments
		rings: list[list[int]] = []
		for height, radius in profile:
			if radius == 0:
				rings.append([surface.vertex(self._axis.point(0.0, 0.0, height))])
				continue
			angles = (360 * step / segments for step in range(segments))
			rings.append([surface.vertex(self._place(angle, height, radius)) for angle in angles])
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		self.geometry.add("pan", surface, Finish.STAINLESS_STEEL)

	def _place(self, angle: float, height: float, radius: float) -> Vector:
		"""A point of the profile at that angle, bent where the lip is."""
		away = (angle - LIP.angle + 180) % 360 - 180
		if abs(away) >= LIP.half:
			return self._axis.point(angle, radius, height)
		share = min(max((height - PAN.rim_top + LIP.depth) / LIP.depth, 0.0), 1.0)
		bent = cos(pi / 2 * away / LIP.half) ** 2 * share**2 * (3 - 2 * share)
		return self._axis.point(angle, radius + LIP.out * bent, height - LIP.dip * bent)

	def _profile(self) -> list[tuple[float, float]]:
		"""(height, radius) pairs in steps no longer than the spacing."""
		lower, upper = PAN.plate_edges
		bead_height, bead_radius = PAN.bead_at
		start, end = PAN.bead_arc
		steps = ceil((end - start) / PAN.bead_step)
		roll: list[Corner] = []
		for step in range(steps + 1):
			angle = radians(start + (end - start) * step / steps)
			roll.append((bead_height + PAN.bead * sin(angle), bead_radius + PAN.bead * cos(angle), None))
		under = bead_height - PAN.bead - 0.08
		inside = bead_height - PAN.bead - 0.03
		corners: list[Corner] = [
			(0.0, 0.0, 0),
			(0.0, PAN.plate_radius, lower),
			(PAN.plate_height, PAN.plate_radius, upper),
			(PAN.foot_height, PAN.foot_radius, upper),
			(under, PAN.radius_at(under), None),
			*roll,
			(inside, PAN.radius_at(inside) - PAN.wall, None),
			(PAN.floor, PAN.radius_at(PAN.floor) - PAN.wall, PAN.turn),
			(PAN.floor, 0.0, 0),
		]
		path = self.geometry.paths.rounded(corners, closed=False)
		profile = [(path[0].x, path[0].y)]
		for near, far in zip(path, path[1:]):
			length = ((far.x - near.x) ** 2 + (far.y - near.y) ** 2) ** 0.5
			pieces = ceil(length / PAN.spacing)
			for piece in range(1, pieces + 1):
				share = piece / pieces
				profile.append((near.x + (far.x - near.x) * share, near.y + (far.y - near.y) * share))
		return profile
