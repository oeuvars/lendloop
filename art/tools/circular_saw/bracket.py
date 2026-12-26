"""The bevel bracket: a half round plate on its foot, with the scale, the curved slot and the lock knob."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import BRACKET


class Bracket:
	"""Builds on the face of the plate, which looks toward the nose."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		middle_y, middle_z = BRACKET.center
		# u reads rightward as the camera sees it, v is up and w leaves the face.
		self._back = Frame(
			Vector((BRACKET.back, middle_y, middle_z)),
			Vector((0.0, -1.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((-1.0, 0.0, 0.0)),
		)
		self._face = Frame(self._back.point(0.0, 0.0, BRACKET.thickness), self._back.u, self._back.v, self._back.w)

	def build(self) -> None:
		self._plate()
		self._scale()
		self._foot()
		self._knob()

	def _plate(self) -> None:
		radius = BRACKET.radius
		corners = [(radius, 0.0, BRACKET.corner)]
		corners += [
			(radius * cos(pi * step / BRACKET.segments), radius * sin(pi * step / BRACKET.segments), None)
			for step in range(1, BRACKET.segments)
		]
		corners.append((-radius, 0.0, BRACKET.corner))
		plate = self.geometry.slabs.build(
			self._back,
			self.geometry.paths.rounded(corners),
			span=(0.0, BRACKET.thickness),
			bevel=BRACKET.edge,
			end_pockets=[Pocket(self._slot(*BRACKET.slot), depth=BRACKET.slot_depth, lip=BRACKET.slot_lip)],
		)
		self.geometry.add("bracket", plate, Finish.MATTE_BLACK).visible_glossy = False
		self._strip()

	def _strip(self) -> None:
		"""A metal strip along the bottom of the slot, without which black on black would hide it."""
		reach, _ = BRACKET.slot
		floor = BRACKET.thickness - BRACKET.slot_depth + BRACKET.strip_lift
		frame = Frame(self._back.point(0.0, 0.0, floor), self._back.u, self._back.v, self._back.w)
		outline = self._slot(reach, BRACKET.strip_half)
		surface = Surface()
		surface.face([surface.vertex(frame.point(point.x, point.y, 0.0), frame.w) for point in outline])
		self.geometry.add("bracket-strip", surface, Finish.SATIN_ALUMINIUM).visible_glossy = False

	def _slot(self, reach: float, half: float) -> list[PathPoint]:
		"""The outline of a curved slot, counterclockwise: the outer arc, an end, the inner arc, the other end."""
		first, last = (radians(degrees) for degrees in BRACKET.slot_span_deg)
		along, around = BRACKET.slot_segments

		def point(center: tuple[float, float], radius: float, angle: float, facing: float) -> PathPoint:
			return PathPoint(
				center[0] + radius * cos(angle),
				center[1] + radius * sin(angle),
				facing * cos(angle),
				facing * sin(angle),
			)

		def end(angle: float) -> tuple[float, float]:
			return (reach * cos(angle), reach * sin(angle))

		turns = [first + (last - first) * step / along for step in range(along + 1)]
		outline = [point((0.0, 0.0), reach + half, angle, 1.0) for angle in turns]
		outline += [point(end(last), half, last + pi * step / around, 1.0) for step in range(1, around)]
		outline += [point((0.0, 0.0), reach - half, angle, -1.0) for angle in reversed(turns)]
		outline += [point(end(first), half, first + pi + pi * step / around, 1.0) for step in range(1, around)]
		return outline

	def _scale(self) -> None:
		"""White marks along the rim and the numbers under them, each upright on its own radius."""
		marks = Surface()
		long, short = BRACKET.mark_lengths
		for (_, start), (_, stop) in zip(BRACKET.scale, BRACKET.scale[1:]):
			for step in range(BRACKET.marks_per_step):
				degrees = start + (stop - start) * step / BRACKET.marks_per_step
				marks.merge(self._mark(degrees, long if step == 0 else short))
		marks.merge(self._mark(BRACKET.scale[-1][1], long))
		self.geometry.add("bracket-marks", marks, Finish.LIGHT_PRINT)

		numbers = Surface()
		for text, degrees in BRACKET.scale:
			if not text:
				continue
			numbers.merge(
				self.geometry.lettering.flat(
					text, frame=self._upright(degrees, BRACKET.number_reach), cap_height=BRACKET.number_height
				)
			)
		self.geometry.add("bracket-numbers", numbers, Finish.LIGHT_PRINT)

	def _mark(self, degrees: float, length: float) -> Surface:
		frame = self._upright(degrees, BRACKET.mark_reach - length / 2)
		return self.geometry.lettering.bar(frame=frame, width=BRACKET.mark_width, height=length)

	def _upright(self, degrees: float, reach: float) -> Frame:
		"""A frame on the face at this angle and distance, whose v points away from the middle."""
		angle = radians(degrees)
		face = self._face
		outward = face.u * cos(angle) + face.v * sin(angle)
		rightward = face.u * sin(angle) - face.v * cos(angle)
		return Frame(face.origin + outward * reach, rightward, outward, face.w)

	def _foot(self) -> None:
		(front, rear), (near, far), span = BRACKET.foot_x, BRACKET.foot_y, BRACKET.foot_z
		corner, edge = BRACKET.foot_round
		plan = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		outline = self.geometry.paths.box(((front + rear) / 2, (near + far) / 2), (rear - front, far - near), corner)
		foot = self.geometry.slabs.build(plan, outline, span=span, bevel=edge)
		self.geometry.add("bracket-foot", foot, Finish.MATTE_BLACK).visible_glossy = False

	def _knob(self) -> None:
		"""A knurled satin ring with a plain cap, in the slot near its end at 45."""
		reach, _ = BRACKET.slot
		angle = radians(BRACKET.knob_degrees)
		place = self._face.point(reach * cos(angle), reach * sin(angle), 0.0)
		axis = Frame(place, self._face.w, self._face.v, self._face.u)
		ring = self.geometry.lathes.knurl(
			axis,
			span=BRACKET.knob_span,
			radius=BRACKET.knob_radius,
			inner=BRACKET.cap[0] / 2,
			teeth=BRACKET.knob_teeth,
			depth=BRACKET.knob_tooth,
		)
		self.geometry.add("bracket-knob", ring, Finish.SATIN_ALUMINIUM)
		radius, end = BRACKET.cap
		profile = [
			(0.0, 0.0, 0.0),
			(0.0, radius, BRACKET.cap_edge / 2),
			(end, radius, BRACKET.cap_edge),
			(end, 0.0, 0.0),
		]
		cap = self.geometry.lathes.build(axis, self.geometry.paths.rounded(profile, closed=False))
		self.geometry.add("bracket-knob-cap", cap, Finish.SATIN_ALUMINIUM)
