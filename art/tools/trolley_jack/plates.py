"""The two off white side plates, which give the jack its shape."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Corner
from materials.types import Finish

from .constants import PLATES, SIDES
from .frames import Frames


class Plates:
	"""Draws the side view once and builds a plate on each side from it."""

	def __init__(self, geometry: Geometry, frames: Frames) -> None:
		self.geometry = geometry
		self._frames = frames

	def build(self) -> None:
		outline = self.geometry.paths.rounded(self._corners())
		half = PLATES.thickness / 2
		for side, sign in SIDES.items():
			surface = self.geometry.slabs.build(
				self._frames.side(sign * PLATES.offset), outline, span=(-half, half), bevel=PLATES.edge
			)
			self.geometry.add(f"plate-{side}", surface, Finish.OFF_WHITE_PLASTIC)

	def _corners(self) -> list[Corner]:
		"""Low at the front, high at the back, with one soft rise between."""
		toe = self._step((PLATES.toe_from, PLATES.toe_to), (PLATES.toe, PLATES.sill))
		top = self._step((PLATES.rise_from, PLATES.rise_to), (PLATES.front_top, PLATES.back_top))
		return [
			(PLATES.front, PLATES.toe, PLATES.front_foot),
			*toe,
			(PLATES.back, PLATES.sill, PLATES.back_foot),
			(PLATES.back, PLATES.back_top, PLATES.back_head),
			*reversed(top),
			(PLATES.front, PLATES.front_top, PLATES.front_head),
		]

	def _step(self, along: tuple[float, float], heights: tuple[float, float]) -> list[Corner]:
		"""Points of a soft step of an edge from one height to another."""
		(start, end), (low, high) = along, heights
		points: list[Corner] = []
		for index in range(PLATES.step_points + 1):
			x = start + (end - start) * index / PLATES.step_points
			share = float(self.geometry.fields.eased(x, start=start, end=end))
			points.append((x, low + (high - low) * share, None))
		return points
