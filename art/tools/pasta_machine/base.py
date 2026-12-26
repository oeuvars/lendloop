"""The plate that the machine stands on, its four feet and the print on its front."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BASE, PRINT


class Base:
	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._plate()
		self._feet()
		self._print()

	def _plate(self) -> None:
		half_x, half_y = BASE.half
		upward = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		outline = self.geometry.paths.box((0.0, 0.0), (2 * half_x, 2 * half_y), BASE.corner)
		plate = self.geometry.slabs.build(upward, outline, span=(-BASE.height, 0.0), bevel=BASE.edge)
		self.geometry.add("base", plate, Finish.OFF_WHITE_PLASTIC)

	def _feet(self) -> None:
		bottom = -BASE.height - BASE.foot_height
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, BASE.foot_radius, BASE.foot_edge),
				(BASE.foot_height + BASE.edge, BASE.foot_radius, 0),
			],
			closed=False,
		)
		along_x, along_y = BASE.foot_spread
		for index, (x, y) in enumerate((x, y) for x in (-along_x, along_x) for y in (-along_y, along_y)):
			upward = Frame(
				Vector((x, y, bottom)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
			)
			self.geometry.add(f"foot-{index}", self.geometry.lathes.build(upward, profile), Finish.MATTE_BLACK)

	def _print(self) -> None:
		front = Frame(
			Vector((PRINT.right, -BASE.half[1], -BASE.height / 2)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		surface = self.geometry.lettering.flat(PRINT.text, frame=front, cap_height=PRINT.cap_height, align="right")
		self.geometry.add("print", surface, Finish.DARK_PRINT)
