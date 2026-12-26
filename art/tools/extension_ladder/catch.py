"""The catch that locks the fly on a rung of the base."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Grip
from materials.types import Finish

from .constants import BASE, CATCH, FLY, RUNG, SIDES


class Catch:
	"""Two steel hooks that sit on a rung of the base, the rod that joins them and the orange grip on it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._hook(f"catch-hook-{side}", sign * CATCH.hook_y)
		self._rod()
		self._grip()

	@property
	def _rod_x(self) -> float:
		return FLY.rung(1) - CATCH.rod_behind

	def _hook(self, name: str, y: float) -> None:
		"""A plate from the rod along the top of the rung under the lowest rung of the fly, and down behind it."""
		rod_x, rod_z = self._rod_x, CATCH.rod_level
		before, below, above = CATCH.eye
		width, height = RUNG.size
		top = BASE.level + height / 2
		seat = top + CATCH.clearance
		behind = FLY.rung(1) + width / 2 + CATCH.clearance
		shoulder = rod_x + CATCH.shoulder
		corners = [
			(rod_x - before, rod_z - below),
			(shoulder, seat),
			(behind, seat),
			(behind, top - CATCH.drop),
			(behind + CATCH.nose, top - CATCH.drop),
			(behind + CATCH.nose, seat + CATCH.arm),
			(shoulder + CATCH.arm / 2, seat + CATCH.arm),
			(shoulder, rod_z + above),
			(rod_x - before, rod_z + above),
		]
		side_view = Frame(Vector((0.0, y, 0.0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				side_view,
				self.geometry.paths.rounded([(x, z, CATCH.corner) for x, z in corners]),
				span=(-CATCH.hook_thickness / 2, CATCH.hook_thickness / 2),
				bevel=CATCH.edge,
			),
			Finish.SATIN_STEEL,
		)

	def _rod(self) -> None:
		reach = FLY.inner_face + CATCH.rod_sink
		axis = Frame(
			Vector((self._rod_x, 0.0, CATCH.rod_level)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0))
		)
		profile = self.geometry.paths.rounded(
			[(-reach, CATCH.rod_radius, 0), (reach, CATCH.rod_radius, 0)], closed=False
		)
		self.geometry.add("catch-rod", self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _grip(self) -> None:
		plan = Frame(Vector((0.0, 0.0, 0.0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		grip = self.geometry.add(
			"catch-grip",
			self.geometry.sliders.build(
				plan,
				center=(self._rod_x, CATCH.grip_shift),
				size=CATCH.grip,
				span=CATCH.grip_span,
				corner=CATCH.grip_corner,
				edge=CATCH.grip_edge,
				grip=Grip(CATCH.grip_lines, CATCH.grip_pitch, CATCH.grip_line, CATCH.grip_depth),
			),
			Finish.ORANGE_PLASTIC,
		)
		# The satin metal round it would otherwise mirror the orange as a pink stain.
		grip.visible_glossy = False
