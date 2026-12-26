"""The thickness dial on the near cheek: a flat ring with its figures and a fluted knob with a pointer."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import CHEEKS, DIAL
from .profiles import Profiles


class Dial:
	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	@property
	def _face(self) -> Frame:
		"""On the face of the near cheek. u reads rightward from outside, v is up and w leaves the cheek."""
		y, z = DIAL.middle
		return Frame(
			Vector((-(CHEEKS.inner + CHEEKS.thickness), y, z)),
			Vector((0.0, -1.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((-1.0, 0.0, 0.0)),
		)

	def build(self) -> None:
		face = self._face
		axis = Frame(face.origin, face.w, face.u, face.v)
		self._profiles.turned(
			"dial-ring",
			axis,
			[(-CHEEKS.step_lip, DIAL.radius, 0), (DIAL.ring, DIAL.radius, DIAL.ring_edge), (DIAL.ring, 0.0, 0)],
			Finish.MATTE_BLACK,
		)
		flutes = self.geometry.lathes.knurl(
			axis,
			span=(DIAL.ring - DIAL.ring_edge, DIAL.flutes_top),
			radius=DIAL.knob,
			inner=DIAL.cap - DIAL.cap_edge,
			teeth=DIAL.flutes,
			depth=DIAL.flute_depth,
		)
		self.geometry.add("dial-flutes", flutes, Finish.TURNED_BLACK)
		self._profiles.turned(
			"dial-cap",
			axis,
			[
				(DIAL.flutes_top - DIAL.cap_edge, DIAL.cap, 0),
				(DIAL.cap_top, DIAL.cap, DIAL.cap_edge),
				(DIAL.cap_top, 0.0, 0),
			],
			Finish.TURNED_BLACK,
		)
		self._figures(face)
		self._pointer(face)

	def _figures(self, face: Frame) -> None:
		for index, figure in enumerate(DIAL.figures):
			angle = radians(DIAL.first_deg - index * DIAL.step_deg)
			place = face.point(DIAL.figure_reach * cos(angle), DIAL.figure_reach * sin(angle), DIAL.ring)
			frame = Frame(place, face.u, face.v, face.w)
			surface = self.geometry.lettering.flat(figure, frame=frame, cap_height=DIAL.figure_height)
			self.geometry.add(f"dial-figure-{figure}", surface, Finish.LIGHT_PRINT)

	def _pointer(self, face: Frame) -> None:
		angle = radians(DIAL.pointer_deg)
		along = face.u * cos(angle) + face.v * sin(angle)
		beside = face.v * cos(angle) - face.u * sin(angle)
		start, end = DIAL.pointer
		place = face.origin + face.w * DIAL.cap_top + along * (start + end) / 2
		bar = self.geometry.lettering.bar(
			frame=Frame(place, along, beside, face.w), width=end - start, height=DIAL.pointer_width
		)
		self.geometry.add("dial-pointer", bar, Finish.LIGHT_PRINT)
