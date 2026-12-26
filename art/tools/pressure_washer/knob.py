"""The orange knob on the near flank: a flange, a round body and a grip bar with a white pointer, 0 and 1."""

from __future__ import annotations

from math import cos, radians, sin

from geometry import Geometry
from geometry.skins import Skin
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import KNOB, PRESSURE_WASHER_SHOTS


class Knob:
	"""Seated square on the flank, its bar pointing at 1."""

	def __init__(self, geometry: Geometry, skin: Skin) -> None:
		self.geometry = geometry
		self._skin = skin

	def build(self) -> None:
		seat = self._skin.frame(KNOB.center)
		self._body(Frame(seat.origin, seat.w, seat.v, seat.u))
		angle = radians(KNOB.pointer_deg)
		along = seat.u * cos(angle) + seat.v * sin(angle)
		self._bar(Frame(seat.origin, along, seat.w.cross(along), seat.w))
		self._numbers()

	def _body(self, axis: Frame) -> None:
		(flange, flange_top), (body, top) = KNOB.flange, KNOB.body
		corners: list[Corner] = [
			(-KNOB.root, 0.0, 0),
			(-KNOB.root, flange, KNOB.edge),
			(flange_top, flange, KNOB.edge),
			(flange_top, body, KNOB.edge / 2),
			(top, body - KNOB.taper, KNOB.round_edge),
			(top, 0.0, 0),
		]
		profile = self.geometry.paths.rounded(corners, closed=False)
		self._orange("knob-body", self.geometry.lathes.build(axis, profile))

	def _bar(self, frame: Frame) -> None:
		"""The grip bar across the face, whose u points the way of the pointer."""
		long, wide, high = KNOB.bar
		top = KNOB.body[1]
		bar = self.geometry.slabs.build(
			frame,
			self.geometry.paths.box((0.0, 0.0), (long, wide), wide / 2 - KNOB.edge / 4),
			span=(top - KNOB.root, top + high),
			bevel=KNOB.edge,
		)
		self._orange("knob-bar", bar)
		start, end, width = KNOB.pointer
		face = frame.point((start + end) / 2, 0.0, top + high + KNOB.lift)
		flat = Frame(face, frame.u, frame.v, frame.w)
		mark = self.geometry.lettering.bar(frame=flat, width=end - start, height=width)
		self.geometry.add("knob-pointer", mark, Finish.LIGHT_PRINT)

	def _numbers(self) -> None:
		x, z = KNOB.center
		marks = Surface()
		for text, (across, up) in zip(("0", "1"), KNOB.numbers):
			sheet = self.geometry.lettering.filled(text, cap_height=KNOB.cap_height, align="center")
			place = (x + across, z + up)
			marks.merge(self._skin.upright(sheet, place=place, shot=PRESSURE_WASHER_SHOTS["hero"]))
		self.geometry.add("knob-numbers", marks, Finish.DARK_PRINT)

	def _orange(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.ORANGE_PLASTIC)
		# The off-white round it would otherwise mirror the orange and take a pink cast.
		part.visible_glossy = False
		part.visible_diffuse = False
