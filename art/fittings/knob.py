"""The orange knob for a hand that the tools share."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import KNOB
from .types import KnobSpec


class Knob:
	"""Revolves the profile of a knob and presses its rim into one soft wave of hollows."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: KnobSpec) -> None:
		corners = list(spec.corners)
		outline = [(point.x, point.y) for point in self.geometry.paths.rounded(corners, closed=False)]
		full = max(radius for _, radius, _ in corners) - KNOB.hollow_depth

		def radius_at(_axial: float, radius: float, turn: int) -> float:
			"""Presses the hollows into the rim, and leaves the middle of the knob round."""
			from_middle = abs(turn % KNOB.hollow_segments / KNOB.hollow_segments - 0.5)
			hollow = self.geometry.fields.eased(from_middle, start=KNOB.hollow_share / 2, end=0.0)
			share = self.geometry.fields.eased(radius, start=spec.round_radius, end=full)
			return radius - KNOB.hollow_depth * float(share * hollow)

		heading = Vector(spec.heading).normalized()
		upright = Vector((0.0, 0.0, 1.0))
		up = (upright - heading * upright.dot(heading)).normalized()
		surface = self.geometry.lathes.shaped(
			Frame(Vector(spec.start), heading, up, heading.cross(up)),
			outline,
			radius_at,
			segments=KNOB.hollows * KNOB.hollow_segments,
		)
		knob = self.geometry.add(spec.name, surface, Finish.ORANGE_PLASTIC)
		# The satin metal round it would otherwise mirror the orange as a pink stain.
		knob.visible_glossy = False
