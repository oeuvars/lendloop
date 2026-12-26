"""The one orange part: a smooth strip let into the crown of the bow, which the hand presses."""

from __future__ import annotations

from math import cos, pi, radians, sin, sqrt

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import BAR, BOW
from .types import BowSection


class SafetyBar:
	"""Sweeps a domed section along the channel and rounds off both of its ends."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, seat: list[BowSection]) -> None:
		surface = Surface(crease_deg=BAR.crease_deg)
		first, last = seat[0].reach + BAR.gap, seat[-1].reach - BAR.gap
		rings = []
		for section in seat:
			if not first <= section.reach <= last:
				continue
			share = self._rounded(min(section.reach - first, last - section.reach))
			lowest = BAR.tip[1]
			rings.append(
				[
					surface.vertex(
						section.point
						+ section.outward * (BAR.floor + (up - BAR.floor) * (lowest + (1 - lowest) * share))
						+ section.across * side * share
					)
					for up, side in self._profile()
				]
			)
		for first_ring, second_ring in zip(rings, rings[1:]):
			surface.bridge(first_ring, second_ring)
		surface.face(rings[0])
		surface.face(rings[-1])
		part = self.geometry.add("safety-bar", surface, Finish.DEEP_ORANGE_PLASTIC)
		# Or it would tint its neighbours.
		part.visible_glossy = part.visible_diffuse = False

	def _rounded(self, distance: float) -> float:
		"""Share of the full width at a distance from an end."""
		share = min(max(distance / BAR.end, 0.0), 1.0)
		return max(sqrt(1.0 - (1.0 - share) ** 2), BAR.tip[0])

	def _profile(self) -> list[tuple[float, float]]:
		"""The section as (out of the arch, across): upright sides under a dome."""
		half = BOW.radius * sin(radians(BAR.channel_deg)) - BAR.gap
		crest = BOW.radius + BAR.proud
		dome = [
			(BAR.shoulder + (crest - BAR.shoulder) * sin(angle), -half * cos(angle))
			for angle in (pi * step / BAR.face_points for step in range(BAR.face_points + 1))
		]
		bottom = BAR.floor + BAR.gap / 2
		return [(bottom, -half), *dome, (bottom, half)]
