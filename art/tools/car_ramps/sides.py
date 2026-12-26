"""The two side plates with their rows of holes, and the rubber strips under them."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import HOLES, PLATE, RAMP, SIDES
from .parts import Parts


class Sides:
	"""A plate follows the deck just above it. Its holes are pressed into the outer face, black inside.

	A hole is deeper than the sheet is thick, as the flange of a pressed hole is, so the plate has no
	inner face. The inside of a ramp is never seen.
	"""

	def __init__(self, geometry: Geometry, parts: Parts) -> None:
		self.geometry = geometry
		self._parts = parts

	def build(self, name: str, origin: Vector) -> None:
		for side, sign in SIDES.items():
			middle = origin + Vector((0.0, sign * (RAMP.inner + RAMP.wall / 2), 0.0))
			self._plate(f"{name}-plate-{side}", middle, sign)
			self._strip(f"{name}-strip-{side}", middle)
			self._floors(f"{name}-hole-{side}", middle, sign)

	def _plate(self, name: str, middle: Vector, sign: float) -> None:
		top = RAMP.high + PLATE.proud
		outline = self.geometry.paths.rounded(
			[
				(0.0, PLATE.sill, PLATE.tip),
				(RAMP.length, PLATE.sill, PLATE.foot),
				(RAMP.length, top, PLATE.head),
				(RAMP.climb, top, RAMP.bend),
				(0.0, RAMP.low + PLATE.proud, PLATE.tip),
			]
		)
		# The side view with its depth running inward, so that the outer face of either plate is the start of the slab.
		frame = Frame(middle, Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, -sign, 0.0)))
		self.geometry.add(name, self._pressed(frame, outline), Finish.OFF_WHITE_PLASTIC)

	def _pressed(self, frame: Frame, outline: list[PathPoint]) -> Surface:
		pockets = [
			Pocket(
				outline=self.geometry.paths.circle(center, radius, segments=HOLES.segments),
				depth=HOLES.depth,
				lip=HOLES.lip,
			)
			for center, radius in self._holes()
		]
		half = RAMP.wall / 2
		surface = self.geometry.slabs.build(frame, outline, span=(-half, half), bevel=PLATE.edge, start_pockets=pockets)
		# The inner face would close the holes at the thickness of the sheet.
		depths = [(vertex - frame.origin).dot(frame.w) for vertex in surface.vertices]
		surface.faces = [
			face for face in surface.faces if any(abs(depths[index] - half) > PLATE.flush for index in face)
		]
		return surface

	def _holes(self) -> list[tuple[tuple[float, float], float]]:
		"""Middle as (X, Z) and radius of each hole, half way up the plate with equal plate between them."""
		holes = []
		x = HOLES.first
		previous = HOLES.radii[0]
		for index, radius in enumerate(HOLES.radii):
			if index:
				x += previous + HOLES.gap + radius
			previous = radius
			deck = min(RAMP.high, RAMP.low + (RAMP.high - RAMP.low) * x / RAMP.climb)
			holes.append(((x, (PLATE.sill + deck + PLATE.proud) / 2), radius))
		return holes

	def _floors(self, name: str, middle: Vector, sign: float) -> None:
		floor = RAMP.wall / 2 - HOLES.depth
		for index, ((x, z), radius) in enumerate(self._holes()):
			self._parts.cylinder(
				f"{name}-{index}",
				self._parts.across(middle + Vector((x, 0.0, z)), sign),
				span=(floor - HOLES.floor, floor + HOLES.floor),
				radius=radius - HOLES.clearance,
				edge=0.0,
				finish=Finish.MATTE_BLACK,
			)

	def _strip(self, name: str, middle: Vector) -> None:
		outline = self.geometry.paths.box(
			(RAMP.length / 2, PLATE.sill / 2), (RAMP.length - PLATE.foot, PLATE.sill), PLATE.strip_edge
		)
		self._parts.slab(name, middle, outline, width=RAMP.wall, edge=PLATE.strip_edge / 2, finish=Finish.MATTE_BLACK)
