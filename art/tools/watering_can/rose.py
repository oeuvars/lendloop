"""The orange collar at the end of the spout and the rose it holds."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.types import Corner
from materials.types import Finish

from .axis import Axis
from .constants import ROSE


class Rose:
	"""A bayonet collar with grip grooves and the cone that opens from it up to its rim."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis

	def build(self) -> None:
		self._collar()
		self._cone()
		self._rim()

	def _turned(self, name: str, corners: list[Corner], finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		surface = self.geometry.lathes.build(self._axis.frame(self._axis.length), profile)
		part = self.geometry.add(name, surface, finish)
		if finish is Finish.ORANGE_PLASTIC:
			# The pale cone beside it would otherwise mirror the orange as a pink stain.
			part.visible_glossy = False

	def _collar(self) -> None:
		start, end = ROSE.collar_span
		floor = ROSE.collar - ROSE.groove_depth
		middle = (start + end) / 2
		first = middle - ((ROSE.grooves - 1) * ROSE.groove_pitch + ROSE.groove) / 2
		corners: list[Corner] = [(start, 0.0, 0), (start, ROSE.collar, ROSE.collar_edge)]
		for index in range(ROSE.grooves):
			low = first + index * ROSE.groove_pitch
			high = low + ROSE.groove
			lip = ROSE.groove_depth / 3
			corners += [(low, ROSE.collar, lip), (low, floor, lip), (high, floor, lip), (high, ROSE.collar, lip)]
		corners += [(end, ROSE.collar, ROSE.collar_edge), (end, 0.0, 0)]
		self._turned("rose-collar", corners, Finish.ORANGE_PLASTIC)

	def _cone(self) -> None:
		near, full = ROSE.cone
		self._turned(
			"rose-cone",
			[(near, 0.0, 0), (near, ROSE.neck, ROSE.rim_edge), (full, ROSE.radius, ROSE.rim_edge), (full, 0.0, 0)],
			Finish.OFF_WHITE_PLASTIC,
		)

	def _rim(self) -> None:
		full = ROSE.cone[1]
		sunk = ROSE.front - ROSE.seat
		# A part of its own, so that the shot can keep the left lift off it.
		self._turned(
			"rose-rim",
			[
				(full, 0.0, 0),
				(full, ROSE.radius, ROSE.rim_edge),
				(ROSE.front, ROSE.radius, ROSE.rim_edge),
				(ROSE.front, ROSE.plate, ROSE.rim_edge / 3),
				(sunk, ROSE.plate, 0),
				(sunk, 0.0, 0),
			],
			Finish.OFF_WHITE_PLASTIC,
		)
