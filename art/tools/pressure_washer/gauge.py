"""The small pressure gauge above the knob: a steel rim, an off-white face, a dark scale and needle."""

from __future__ import annotations

from math import cos, radians, sin

from geometry import Geometry
from geometry.skins import Skin
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import GAUGE


class Gauge:
	"""Set into the flank on the same upright line as the knob."""

	def __init__(self, geometry: Geometry, skin: Skin) -> None:
		self.geometry = geometry
		self._skin = skin

	def build(self) -> None:
		seat = self._skin.frame(GAUGE.center)
		self._rim(Frame(seat.origin, seat.w, seat.v, seat.u))
		self._face(Frame(seat.origin + seat.w * GAUGE.face, seat.u, seat.v, seat.w))

	def _rim(self, axis: Frame) -> None:
		radius, inner, high = GAUGE.rim
		edge = (radius - inner) / 2
		corners: list[Corner] = [
			(-GAUGE.root, inner, 0),
			(-GAUGE.root, radius, GAUGE.edge),
			(high, radius, edge),
			(high, inner, edge / 2),
			(-GAUGE.root, inner, 0),
		]
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add("gauge-rim", self.geometry.lathes.build(axis, profile), Finish.DRAWN_STEEL)
		back, front = -GAUGE.root, GAUGE.face
		face: list[Corner] = [(back, 0.0, 0), (back, inner, 0), (front, inner, 0), (front, 0.0, 0)]
		disc = self.geometry.lathes.build(axis, self.geometry.paths.rounded(face, closed=False))
		self.geometry.add("gauge-face", disc, Finish.OFF_WHITE_PLASTIC)

	def _face(self, frame: Frame) -> None:
		"""Ticks round the upper part, the needle and its hub."""
		first, last = GAUGE.scale_deg
		start, end, width = GAUGE.tick
		marks = Surface()
		for index in range(GAUGE.ticks):
			angle = radians(first + (last - first) * index / (GAUGE.ticks - 1))
			along = frame.u * cos(angle) + frame.v * sin(angle)
			middle = frame.origin + along * ((start + end) / 2) + frame.w * GAUGE.lift
			tick = Frame(middle, along, frame.w.cross(along), frame.w)
			marks.merge(self.geometry.lettering.bar(frame=tick, width=end - start, height=width))
		angle = radians(GAUGE.needle_deg)
		along = frame.u * cos(angle) + frame.v * sin(angle)
		tail, tip, thick = GAUGE.needle
		middle = frame.origin + along * ((tip - tail) / 2) + frame.w * GAUGE.lift * 2
		needle = Frame(middle, along, frame.w.cross(along), frame.w)
		marks.merge(self.geometry.lettering.bar(frame=needle, width=tip + tail, height=thick))
		hub = Frame(frame.origin + frame.w * GAUGE.lift * 3, frame.u, frame.v, frame.w)
		marks.merge(self.geometry.lettering.dot(frame=hub, radius=GAUGE.hub, segments=GAUGE.segments))
		self.geometry.add("gauge-marks", marks, Finish.DARK_PRINT)
