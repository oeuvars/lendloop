"""A black mains lead: strain relief, cable and a two pin plug with its pins."""

from __future__ import annotations

from dataclasses import replace
from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Matrix, Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import LEAD
from .types import LeadRun


class Lead:
	"""Turns the sleeve and the plug, and sweeps the cable between them."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, run: LeadRun) -> None:
		if run.size != 1.0:
			self._sized(run)
			return
		self._relief(run)
		self._cable(run)
		self._plug(run)
		self._pins(run)

	def _sized(self, run: LeadRun) -> None:
		"""A lead of another size: built at full size through places that are as much larger, then brought down."""

		def full(point: tuple[float, float, float]) -> tuple[float, float, float]:
			return tuple(value / run.size for value in point)

		first = len(self.geometry.objects)
		through = tuple(full(point) for point in run.through)
		self.build(replace(run, size=1.0, exit=full(run.exit), through=through, plug=full(run.plug)))
		for part in self.geometry.objects[first:]:
			part.data.transform(Matrix.Scale(run.size, 4))

	def _frame(self, origin: tuple[float, float, float], heading: tuple[float, float, float]) -> Frame:
		"""A frame whose u runs along the heading and whose v is as upright as that allows."""
		along = Vector(heading).normalized()
		upright = Vector((0.0, 0.0, 1.0)) if abs(along.z) < LEAD.steepest else Vector((1.0, 0.0, 0.0))
		up = (upright - along * upright.dot(along)).normalized()
		return Frame(Vector(origin), along, up, along.cross(up))

	def _turned(self, frame: Frame, corners: list[Corner]) -> Surface:
		return self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))

	def _relief(self, run: LeadRun) -> None:
		"""A collar against the tool and a taper with grooves cut round it."""
		start = LEAD.collar_length
		end = start + LEAD.relief_length

		def radius(position: float) -> float:
			share = (position - start) / LEAD.relief_length
			return LEAD.relief_root + (LEAD.relief_tip - LEAD.relief_root) * share

		corners: list[Corner] = [
			(-LEAD.collar_root, 0.0, 0),
			(-LEAD.collar_root, LEAD.collar_radius, 0),
			(start, LEAD.collar_radius, LEAD.collar_edge),
			(start, LEAD.relief_root, 0),
		]
		pitch = LEAD.relief_length / LEAD.grooves
		for index in range(LEAD.grooves):
			low = start + (index + 0.5) * pitch - LEAD.groove_width / 2
			high = low + LEAD.groove_width
			corners += [
				(low, radius(low), LEAD.groove_edge),
				(low, radius(low) - LEAD.groove_depth, LEAD.groove_edge),
				(high, radius(high) - LEAD.groove_depth, LEAD.groove_edge),
				(high, radius(high), LEAD.groove_edge),
			]
		corners += [(end, LEAD.relief_tip, LEAD.relief_edge), (end, 0.0, 0)]
		sleeve = self._turned(self._frame(run.exit, run.exit_heading), corners)
		self.geometry.add("lead-relief", sleeve, Finish.TURNED_BLACK)

	def _cable(self, run: LeadRun) -> None:
		leave = Vector(run.exit_heading).normalized()
		arrive = Vector(run.plug_heading).normalized()
		first = Vector(run.exit) + leave * (LEAD.collar_length + LEAD.relief_length - LEAD.cable_bite)
		last = Vector(run.plug) + arrive * LEAD.cable_bite
		line = self.geometry.sweeps.line(
			[first, *(Vector(point) for point in run.through), last],
			headings=(leave, arrive),
			spacing=LEAD.cable_spacing,
		)
		self.geometry.add("lead-cable", self.geometry.sweeps.round(line, LEAD.cable_radius), Finish.MATTE_BLACK)

	@property
	def _face(self) -> float:
		"""Distance from the cable end of the plug to its face."""
		return LEAD.neck_length + LEAD.cone_length + LEAD.rim_length

	def _plug(self, run: LeadRun) -> None:
		"""Neck with grip rings, cone, rim and a face with a recessed ring."""
		corners: list[Corner] = [(0.0, 0.0, 0), (0.0, LEAD.neck_radius, LEAD.ring_edge)]
		pitch = LEAD.neck_length / LEAD.rings
		crest = LEAD.neck_radius + LEAD.ring_height
		for index in range(LEAD.rings):
			low = (index + 0.5) * pitch - LEAD.ring_width / 2
			high = low + LEAD.ring_width
			corners += [
				(low, LEAD.neck_radius, 0),
				(low, crest, LEAD.ring_edge),
				(high, crest, LEAD.ring_edge),
				(high, LEAD.neck_radius, 0),
			]
		inner, outer = LEAD.recess_radii
		floor = self._face - LEAD.recess_depth
		corners += [
			(LEAD.neck_length, LEAD.neck_radius, LEAD.cone_edge),
			(LEAD.neck_length + LEAD.cone_length, LEAD.plug_radius, LEAD.shoulder_edge),
			(self._face, LEAD.plug_radius, LEAD.face_edge),
			(self._face, outer, LEAD.recess_edge),
			(floor, outer, LEAD.recess_edge),
			(floor, inner, LEAD.recess_edge),
			(self._face, inner, LEAD.recess_edge),
			(self._face, 0.0, 0),
		]
		plug = self._turned(self._frame(run.plug, run.plug_heading), corners)
		self.geometry.add("lead-plug", plug, Finish.MATTE_BLACK)

	def _pins(self, run: LeadRun) -> None:
		frame = self._frame(run.plug, run.plug_heading)
		roll = radians(run.pin_roll_deg)
		across = frame.v * cos(roll) + frame.w * sin(roll)
		profile = self.geometry.paths.rounded(
			[
				(-LEAD.pin_root, 0.0, 0),
				(-LEAD.pin_root, LEAD.pin_radius, 0),
				(LEAD.pin_length, LEAD.pin_radius, LEAD.pin_tip),
				(LEAD.pin_length, 0.0, 0),
			],
			closed=False,
		)
		pins = Surface()
		for side in (-0.5, 0.5):
			origin = frame.origin + frame.u * self._face + across * (side * LEAD.pin_spacing)
			pins.merge(
				self.geometry.lathes.build(
					Frame(origin, frame.u, frame.v, frame.w), profile, segments=LEAD.pin_segments
				)
			)
		self.geometry.add("lead-pins", pins, Finish.SATIN_STEEL)
