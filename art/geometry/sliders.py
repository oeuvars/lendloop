"""Sliding controls."""

from __future__ import annotations

from .constants import SLIDER
from .paths import Paths
from .slab import Slabs
from .surface import Surface
from .types import Frame, Grip, Pocket


class Sliders:
	"""A rounded block that runs in a slot, with grip lines cut across its travel."""

	def __init__(self, paths: Paths, slabs: Slabs) -> None:
		self.paths = paths
		self.slabs = slabs

	def build(
		self,
		frame: Frame,
		*,
		center: tuple[float, float],
		size: tuple[float, float],
		span: tuple[float, float],
		corner: float,
		edge: float,
		grip: Grip,
	) -> Surface:
		"""center and size are in the frame's u and v. span is the foot and the top along w."""
		# Lines are narrow along the travel, and stack that way.
		travel = 0 if grip.line[0] < grip.line[1] else 1
		lines = []
		for index in range(grip.count):
			position = list(center)
			position[travel] += (index - (grip.count - 1) / 2) * grip.pitch
			outline = self.paths.box((position[0], position[1]), grip.line, min(grip.line) * SLIDER.line_corner)
			lines.append(Pocket(outline, depth=grip.depth, lip=SLIDER.line_lip))
		return self.slabs.build(
			frame,
			self.paths.box(center, size, corner),
			span=span,
			bevel=(SLIDER.foot, edge),
			end_pockets=lines,
		)
