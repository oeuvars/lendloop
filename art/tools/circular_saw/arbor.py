"""What holds the blade: the boss behind it, the black flange in front and the steel hex bolt."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import ARBOR, BLADE, DRUM


class Arbor:
	"""Turned parts on the axis of the blade and the hexagon of the bolt."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		face = ARBOR.y - BLADE.thickness / 2
		# Out of the face of the blade, toward the camera.
		front = Frame(
			Vector((ARBOR.x, face, ARBOR.z)),
			Vector((0.0, -1.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
		)
		thickness, edge = ARBOR.flange_thickness, ARBOR.flange_edge
		floor = thickness - ARBOR.dish_depth
		self._turned(
			"flange",
			front,
			[
				(-ARBOR.edge, 0.0, 0.0),
				(-ARBOR.edge, ARBOR.flange_radius, ARBOR.edge),
				(thickness, ARBOR.flange_radius, edge),
				(thickness, ARBOR.dish_radius, ARBOR.edge),
				(floor, ARBOR.dish_radius - ARBOR.dish_depth, ARBOR.edge / 2),
				(floor, 0.0, 0.0),
			],
			Finish.TURNED_BLACK,
		)
		top = floor + ARBOR.washer_thickness
		self._turned(
			"washer",
			front,
			[
				(floor - ARBOR.edge, 0.0, 0.0),
				(floor - ARBOR.edge, ARBOR.washer_radius, ARBOR.edge / 2),
				(top, ARBOR.washer_radius, ARBOR.washer_thickness / 2),
				(top, 0.0, 0.0),
			],
			Finish.SATIN_STEEL,
		)
		self._bolt(face, top)
		self._behind()

	def _bolt(self, face: float, seat: float) -> None:
		turn = radians(ARBOR.bolt_turn_deg)
		corners = [
			(
				ARBOR.bolt_reach * cos(turn + 2 * pi * step / ARBOR.bolt_corners),
				ARBOR.bolt_reach * sin(turn + 2 * pi * step / ARBOR.bolt_corners),
				ARBOR.bolt_corner,
			)
			for step in range(ARBOR.bolt_corners)
		]
		frame = Frame(
			Vector((ARBOR.x, face, ARBOR.z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		head = self.geometry.slabs.build(
			frame,
			self.geometry.paths.rounded(corners),
			span=(seat - ARBOR.edge, seat + ARBOR.bolt_height),
			bevel=(ARBOR.bolt_edge / 4, ARBOR.bolt_edge),
		)
		self.geometry.add("bolt", head, Finish.SATIN_STEEL).visible_glossy = False

	def _behind(self) -> None:
		"""The boss of the blade and the core in the gap between guard and drum."""
		far = ARBOR.y + BLADE.thickness / 2
		for name, radius, span, x, z in (
			("arbor-boss", ARBOR.boss_radius, (far, ARBOR.boss_far), ARBOR.x, ARBOR.z),
			("arbor-core", ARBOR.core_radius, ARBOR.core_span, *DRUM.center),
		):
			low, high = span
			frame = Frame(
				Vector((x, low, z)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((-1.0, 0.0, 0.0))
			)
			length = high - low
			self._turned(
				name,
				frame,
				[
					(0.0, 0.0, 0.0),
					(0.0, radius, ARBOR.edge),
					(length, radius, ARBOR.edge),
					(length, 0.0, 0.0),
				],
				Finish.MATTE_BLACK,
			)

	def _turned(self, name: str, frame: Frame, corners: list[Corner], finish: Finish) -> None:
		surface = self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add(name, surface, finish).visible_glossy = False
