"""The orange speed knob, its notch and the seven speeds printed round its left."""

from __future__ import annotations

from math import cos, pi, radians, sin

from geometry import Geometry
from geometry.skins import Skin
from geometry.surface import Surface
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import KNOB, SPEEDS, STAND_MIXER_SHOTS


class Knob:
	"""Seated square on the flank, its notch at speed 1."""

	def __init__(self, geometry: Geometry, skin: Skin) -> None:
		self.geometry = geometry
		self._skin = skin

	def build(self) -> None:
		seat = self._skin.frame(KNOB.center)
		self._ring(Frame(seat.origin, seat.w, seat.v, seat.u))
		first, last = SPEEDS.angles_deg
		angle = radians(first + (last - first) / (SPEEDS.speeds - 1))
		along = seat.u * cos(angle) + seat.v * sin(angle)
		self._face(Frame(seat.origin, along, seat.w.cross(along), seat.w))
		self._scale()

	def _ring(self, axis: Frame) -> None:
		(start, end), inner, edge = KNOB.ring_span, KNOB.core_radius, KNOB.ring_edge
		corners = [
			(start, inner, KNOB.inner_edge),
			(start, KNOB.radius, edge),
			(end, KNOB.radius, edge),
			(end, inner, KNOB.inner_edge),
		]
		outline = [(point.x, point.y) for point in self.geometry.paths.rounded(corners)]
		fields = self.geometry.fields

		def radius_at(_axial: float, radius: float, turn: int) -> float:
			"""Hollows the rim in one smooth wave."""
			hollow = sin(pi * (turn % KNOB.flute_segments) / KNOB.flute_segments) ** KNOB.flute_power
			share = float(fields.eased(radius, start=inner, end=KNOB.radius - edge))
			return radius - KNOB.flute_depth * share * hollow

		ring = self.geometry.lathes.shaped(
			axis, outline, radius_at, segments=KNOB.flutes * KNOB.flute_segments, closed=True
		)
		self._orange("knob-ring", ring)

	def _face(self, frame: Frame) -> None:
		"""The face, whose u points along the notch."""
		inner, outer = KNOB.notch_span
		middle = (inner + outer) / 2
		notch = Pocket(
			self.geometry.paths.box((middle, 0.0), (outer - inner, KNOB.notch_width), KNOB.notch_width / 2),
			depth=KNOB.notch_depth,
			lip=KNOB.notch_lip,
		)
		face = self.geometry.slabs.build(
			frame,
			self.geometry.paths.circle((0.0, 0.0), KNOB.face_radius, segments=KNOB.segments),
			span=KNOB.face_span,
			bevel=KNOB.face_edges,
			end_pockets=[notch],
		)
		self._orange("knob-face", face)
		floor = frame.point(middle, 0.0, KNOB.face_span[1] - KNOB.notch_depth)
		bar = self.geometry.lettering.bar(
			frame=Frame(floor, frame.u, frame.v, frame.w),
			width=outer - inner - KNOB.notch_width,
			height=KNOB.bar_width,
		)
		self.geometry.add("knob-pointer", bar, Finish.LIGHT_PRINT)

	def _scale(self) -> None:
		center_x, center_z = KNOB.center
		first, last = SPEEDS.angles_deg
		inner, outer = SPEEDS.tick_span
		marks = Surface()
		for speed in range(SPEEDS.speeds):
			angle = radians(first + (last - first) * speed / (SPEEDS.speeds - 1))
			across, up = cos(angle), sin(angle)
			half = SPEEDS.tick_width / 2
			# Cut along its length, so that it follows the curve of the flank.
			cuts = SPEEDS.tick_cuts
			places = [
				(center_x + across * reach - up * side, center_z + up * reach + across * side)
				for reach in (inner + (outer - inner) * step / cuts for step in range(cuts + 1))
				for side in (-half, half)
			]
			faces = [[2 * step, 2 * step + 1, 2 * step + 3, 2 * step + 2] for step in range(cuts)]
			marks.merge(self._skin.draped((places, faces)))
		for speed, angle in ((0, first), (SPEEDS.speeds - 1, last)):
			points, faces = self.geometry.lettering.filled(str(speed), cap_height=SPEEDS.cap_height, align="center")
			across, up = cos(radians(angle)), sin(radians(angle))
			place = (center_x + across * SPEEDS.number_reach, center_z + up * SPEEDS.number_reach)
			marks.merge(self._skin.upright((points, faces), place=place, shot=STAND_MIXER_SHOTS["hero"]))
		self.geometry.add("knob-scale", marks, Finish.DARK_PRINT)

	def _orange(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.ORANGE_PLASTIC)
		# The off-white round it would otherwise mirror the orange, or take its bounced light, and turn pink.
		part.visible_glossy = False
		part.visible_diffuse = False
