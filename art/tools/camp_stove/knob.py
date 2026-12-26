"""The orange gas knob: a flange, a tapered body with a dished face, a grip bar from rim to rim and a white pointer."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import FRONT, KNOB, SCALE
from .front import Front


class Knob:
	"""Its pointer stands at the zero of the printed scale."""

	def __init__(self, geometry: Geometry, front: Front) -> None:
		self.geometry = geometry
		self._front = front

	def build(self) -> None:
		wall = self._front.frame(FRONT.knob_x, FRONT.center_z)
		axis = Frame(wall.origin, wall.w, wall.u, wall.v)
		self._turned(
			"knob-flange",
			axis,
			[
				(-KNOB.root, KNOB.flange_radius, 0),
				(KNOB.flange_height, KNOB.flange_radius, KNOB.flange_edge),
				(KNOB.flange_height, 0.0, 0),
			],
		)
		foot, face = KNOB.radii
		self._turned(
			"knob-body",
			axis,
			[
				(KNOB.flange_height - KNOB.root, foot, 0),
				(KNOB.face, face, KNOB.face_edge),
				(KNOB.face, KNOB.dish_radius, KNOB.dish_edge),
				(KNOB.dish_floor, KNOB.dish_radius - KNOB.dish_edge, KNOB.dish_edge),
				(KNOB.dish_floor, 0.0, 0),
			],
		)
		angle = radians(SCALE.zero_deg)
		along = wall.u * cos(angle) + wall.v * sin(angle)
		beside = wall.v * cos(angle) - wall.u * sin(angle)
		# The side view of the bar, drawn along it and out of the wall, and extruded across.
		half = KNOB.bar_length / 2
		low, high = KNOB.bar_span
		foot_round, end_round = KNOB.bar_ends
		side = self.geometry.paths.rounded(
			[(-half, low, foot_round), (half, low, foot_round), (half, high, end_round), (-half, high, end_round)]
		)
		bar = self.geometry.slabs.build(
			Frame(wall.origin, along, wall.w, beside),
			side,
			span=(-KNOB.bar_width / 2, KNOB.bar_width / 2),
			bevel=KNOB.bar_edge,
		)
		self._orange("knob-bar", bar)
		start, end = KNOB.pointer
		pointer = Frame(wall.origin + along * (start + end) / 2 + wall.w * KNOB.bar_span[1], along, beside, wall.w)
		self.geometry.add(
			"knob-pointer",
			self.geometry.lettering.bar(frame=pointer, width=end - start, height=KNOB.pointer_width),
			Finish.LIGHT_PRINT,
		)

	def _turned(self, name: str, axis: Frame, corners: list[Corner]) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self._orange(name, self.geometry.lathes.build(axis, profile))

	def _orange(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.ORANGE_PLASTIC)
		# The off-white round it would otherwise mirror the orange and take a pink cast.
		part.visible_glossy = False
		part.visible_diffuse = False
