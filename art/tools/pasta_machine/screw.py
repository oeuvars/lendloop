"""The screw of the clamp with its coarse thread, the pressure plate on top and the T bar below."""

from __future__ import annotations

from math import ceil

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import CLAMP, SCREW_THREAD
from .profiles import Profiles


class ClampScrew:
	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		self._thread()
		self._plate()
		self._handle()

	def _upright(self, height: float) -> Frame:
		return self._profiles.axis((0.0, CLAMP.screw_y, height), (0.0, 0.0, 1.0))

	def _thread(self) -> None:
		low, high = SCREW_THREAD.span
		rows = ceil((high - low) / SCREW_THREAD.row)
		crest = SCREW_THREAD.core + SCREW_THREAD.depth
		outline = [(0.0, 0.0)]
		outline += [((high - low) * row / rows, crest) for row in range(rows + 1)]
		outline.append((high - low, 0.0))

		def radius_at(along: float, radius: float, turn: int) -> float:
			if radius < crest:
				return radius
			phase = (along / SCREW_THREAD.pitch - turn / SCREW_THREAD.segments) % 1.0
			# A flat root and a flat crest with a flank between them on both sides.
			rise = min(1.0, max(0.0, 1.8 * (1.0 - abs(2.0 * phase - 1.0)) - 0.4))
			return SCREW_THREAD.core + SCREW_THREAD.depth * rise

		surface = self.geometry.lathes.shaped(self._upright(low), outline, radius_at, segments=SCREW_THREAD.segments)
		self.geometry.add("screw", surface, Finish.SATIN_STEEL)

	def _plate(self) -> None:
		low, high = SCREW_THREAD.plate
		radius, neck = SCREW_THREAD.neck
		self._profiles.turned(
			"screw-neck", self._upright(0.0), [(neck, radius, 0), (low + SCREW_THREAD.plate_edge, radius, 0)],
			Finish.SATIN_STEEL,
		)
		self._profiles.turned(
			"screw-plate",
			self._upright(0.0),
			[
				(low, 0.0, 0),
				(low, SCREW_THREAD.plate_radius, SCREW_THREAD.plate_edge),
				(high, SCREW_THREAD.plate_radius, SCREW_THREAD.plate_edge),
				(high, 0.0, 0),
			],
			Finish.SATIN_STEEL,
		)

	def _handle(self) -> None:
		radius, low, high = SCREW_THREAD.head
		self._profiles.rod(
			"screw-head",
			(0.0, CLAMP.screw_y, low),
			(0.0, CLAMP.screw_y, high),
			radius,
			SCREW_THREAD.plate_edge,
			Finish.SATIN_STEEL,
		)
		height, half = SCREW_THREAD.bar_height, SCREW_THREAD.bar_half
		self._profiles.rod(
			"screw-bar",
			(-half, CLAMP.screw_y, height),
			(half, CLAMP.screw_y, height),
			SCREW_THREAD.bar_radius,
			SCREW_THREAD.bar_radius / 2,
			Finish.SATIN_STEEL,
		)
		end = SCREW_THREAD.bar_end
		for index, side in enumerate((-1.0, 1.0)):
			self._profiles.rod(
				f"screw-bar-end-{index}",
				(side * half - end * 0.7, CLAMP.screw_y, height),
				(side * half + end * 0.7, CLAMP.screw_y, height),
				end,
				end * 0.65,
				Finish.SATIN_STEEL,
			)
