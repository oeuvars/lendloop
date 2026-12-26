"""The drain low on the front."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import DRAIN
from .walls import Walls


class Drain:
	"""A black ring on the wall, in it the cap with its slot, and beside them the marks for closed and open."""

	def __init__(self, geometry: Geometry, walls: Walls) -> None:
		self.geometry = geometry
		self._walls = walls

	def build(self) -> None:
		wall = self._walls.front(*DRAIN.middle)
		# A lathe turns round its u axis, which here runs out of the wall.
		axis = Frame(wall.origin, wall.w, wall.u, wall.v)
		inner = DRAIN.ring - DRAIN.ring_width
		ring = self.geometry.paths.rounded(
			[
				(-DRAIN.root, inner, 0),
				(-DRAIN.root, DRAIN.ring, 0),
				(DRAIN.ring_rise, DRAIN.ring, DRAIN.edge),
				(DRAIN.ring_rise, inner, DRAIN.edge),
				(-DRAIN.root, inner, 0),
			],
			closed=False,
		)
		self.geometry.add("drain-ring", self.geometry.lathes.build(axis, ring), Finish.MATTE_BLACK)
		self._cap(wall)
		for name, turn, inner in (("closed", 0.5, 0.0), ("open", 0.0, DRAIN.mark - DRAIN.mark_line)):
			self._mark(f"drain-mark-{name}", wall, turn * pi, inner)

	def _cap(self, wall: Frame) -> None:
		"""A flat cap whose slot stands upright, toward the dot, while the drain is closed."""
		outline = self.geometry.paths.circle((0.0, 0.0), DRAIN.cap, segments=DRAIN.segments)
		width, length = DRAIN.slot
		slot = Pocket(
			outline=self.geometry.paths.box((0.0, 0.0), DRAIN.slot, width * 0.49),
			depth=DRAIN.slot_depth,
			lip=DRAIN.slot_lip,
		)
		span = (-DRAIN.root, DRAIN.cap_rise)
		surface = self.geometry.slabs.build(wall, outline, span=span, bevel=DRAIN.edge, end_pockets=[slot])
		self.geometry.add("drain-cap", surface, Finish.MATTE_BLACK)

	def _mark(self, name: str, wall: Frame, angle: float, inner: float) -> None:
		"""A printed dot, or a ring where an inner radius is given, at an angle round the drain."""
		x, y = DRAIN.mark_reach * cos(angle), DRAIN.mark_reach * sin(angle)
		turns = [2 * pi * step / DRAIN.mark_segments for step in range(DRAIN.mark_segments)]
		surface = Surface()
		rings = [
			[
				surface.vertex(
					wall.point(x + radius * cos(turn), y + radius * sin(turn), TESSELLATION.print_lift), wall.w
				)
				for turn in turns
			]
			for radius in (DRAIN.mark, inner)
			if radius > 0
		]
		if len(rings) == 1:
			surface.face(rings[0])
		else:
			surface.bridge(*rings)
		self.geometry.add(name, surface, Finish.DARK_PRINT)
