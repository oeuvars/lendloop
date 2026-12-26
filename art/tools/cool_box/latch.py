"""The orange latch and the black plate it sits on."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import LATCH


class Latch:
	"""The plate fills the step from the wall to the lid, and the latch bridges the seam on it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		# In this frame the outline is seen from the front and w runs out toward the viewer.
		along, up = Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0))
		frame = Frame(Vector((0.0, 0.0, 0.0)), along, up, Vector((0.0, -1.0, 0.0)))
		plate = self.geometry.paths.box((0.0, LATCH.plate_middle), LATCH.plate, LATCH.plate_corner)
		span = (LATCH.plate_face - LATCH.plate_depth, LATCH.plate_face)
		surface = self.geometry.slabs.build(frame, plate, span=span, bevel=LATCH.plate_edge)
		self.geometry.add("latch-plate", surface, Finish.MATTE_BLACK)

		lever = self.geometry.paths.box((0.0, LATCH.lever_middle), LATCH.lever, LATCH.lever_corner)
		lines = [
			Pocket(
				outline=self.geometry.paths.box(
					(0.0, LATCH.lever_middle + LATCH.line_start + index * LATCH.line_pitch),
					LATCH.line,
					LATCH.line[1] * 0.49,
				),
				depth=LATCH.line_depth,
				lip=LATCH.line_lip,
			)
			for index in range(LATCH.lines)
		]
		span = (LATCH.plate_face - LATCH.lever_edge, LATCH.plate_face + LATCH.lever_rise)
		surface = self.geometry.slabs.build(frame, lever, span=span, bevel=LATCH.lever_edge, end_pockets=lines)
		part = self.geometry.add("latch-lever", surface, Finish.ORANGE_PLASTIC)
		# The pale wall round it would otherwise mirror the orange as a pink stain.
		part.visible_glossy = False
