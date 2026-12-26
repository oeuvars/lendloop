"""The orange catch on one ramp and the stud on the other that it closes on."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import RivetSpec
from geometry import Geometry
from geometry.types import Pocket
from materials.types import Finish

from .constants import CATCH, RAMP, SIDES
from .parts import Parts


class Catch:
	"""Both sit on the outside of a near plate, near its top end."""

	def __init__(self, geometry: Geometry, parts: Parts, fittings: Fittings) -> None:
		self.geometry = geometry
		self._parts = parts
		self._fittings = fittings

	def lever(self, name: str, origin: Vector) -> None:
		"""A black plate and on it the orange lever with its grip lines and the head of its pivot."""
		x, z = CATCH.middle
		face = RAMP.inner + RAMP.wall
		base = self.geometry.paths.box(CATCH.middle, CATCH.base, CATCH.base_corner)
		self._parts.slab(
			f"{name}-catch-plate",
			origin + Vector((0.0, SIDES["near"] * (face + (CATCH.base_rise - CATCH.root) / 2), 0.0)),
			base,
			width=CATCH.base_rise + CATCH.root,
			edge=CATCH.edge,
			finish=Finish.MATTE_BLACK,
		)
		self._paddle(f"{name}-catch-lever", origin, face + CATCH.base_rise)
		pivot = origin + Vector((x, SIDES["near"] * (face + CATCH.base_rise + CATCH.lever_rise), z - CATCH.pivot_drop))
		outward = (0.0, SIDES["near"], 0.0)
		self._fittings.rivet(RivetSpec(f"{name}-catch-pivot", tuple(pivot), outward, CATCH.pivot_radius))

	def _paddle(self, name: str, origin: Vector, seat: float) -> None:
		x, z = CATCH.middle
		lines = [
			Pocket(
				outline=self.geometry.paths.box(
					(x, z + CATCH.line_start + index * CATCH.line_pitch), CATCH.line, CATCH.line[1] * 0.49
				),
				depth=CATCH.line_depth,
				lip=CATCH.line_lip,
			)
			for index in range(CATCH.lines)
		]
		width = CATCH.lever_rise + CATCH.root
		middle = origin + Vector((0.0, SIDES["near"] * (seat + (CATCH.lever_rise - CATCH.root) / 2), 0.0))
		surface = self.geometry.slabs.build(
			self._parts.side(middle),
			self.geometry.paths.box(CATCH.middle, CATCH.lever, CATCH.lever_corner),
			span=(-width / 2, width / 2),
			bevel=CATCH.edge,
			start_pockets=lines,
		)
		lever = self.geometry.add(name, surface, Finish.ORANGE_PLASTIC)
		# The white plate round it would otherwise mirror the orange as a pink stain.
		lever.visible_glossy = False

	def stud(self, name: str, origin: Vector) -> None:
		x, z = CATCH.middle
		face = RAMP.inner + RAMP.wall
		axis = self._parts.across(origin + Vector((x, 0.0, z)), SIDES["near"])
		for part, rise, radius in (
			("collar", CATCH.collar_rise, CATCH.collar_radius),
			("stud", CATCH.stud_rise, CATCH.stud_radius),
		):
			self._parts.cylinder(
				f"{name}-{part}",
				axis,
				span=(face - CATCH.root, face + rise),
				radius=radius,
				edge=CATCH.edge,
				finish=Finish.SATIN_STEEL,
			)
