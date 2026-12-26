"""A wheel: a black tyre round a dished disc with a hub, the same on both faces."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Bore, Corner, Frame, PathPoint, Plane
from materials.types import Finish

from .constants import WHEEL
from .types import WheelSpec


class Wheel:
	"""Sweeps the tyre round the axle, turns the disc and cuts the holes in its web.

	A frame of a face has u along the axle out of that face, v upright and w toward
	the front of a wheel on the near side. v and w are the same for both faces, so
	their rings of vertices meet.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: WheelSpec) -> None:
		shown = self._frame(spec)
		back = Frame(shown.origin, -shown.u, shown.v, shown.w)
		self._tyre(spec, shown)
		self._rim(spec, shown)
		for face, frame in (("front", shown), ("back", back)):
			self._web(spec, frame, face)
			self._hub(spec, frame, face)
			self._cap(spec, frame, face)
		if spec.valve:
			self._valve(spec, shown)

	def _frame(self, spec: WheelSpec) -> Frame:
		"""The frame of the face that shows."""
		out = Vector(spec.axle).normalized()
		upright = Vector((0.0, 0.0, 1.0))
		up = (upright - out * upright.dot(out)).normalized()
		return Frame(Vector(spec.middle), out, up, out.cross(up))

	def _turned(self, frame: Frame, corners: list[Corner], *, segments: int = TESSELLATION.lathe_segments) -> Surface:
		profile = self.geometry.paths.rounded(corners, closed=False)
		return self.geometry.lathes.build(frame, profile, segments=segments)

	def _tyre(self, spec: WheelSpec, frame: Frame) -> None:
		"""A closed skin whose section is pushed in along its normal for the grooves and between the blocks."""
		half = spec.width / 2
		foot = spec.disc_radius - WHEEL.seam * spec.width
		height = spec.radius - foot
		wall = foot + height * WHEEL.sidewall
		segments = spec.blocks * WHEEL.block_segments or TESSELLATION.lathe_segments
		# The blocks of one shoulder stand half a pitch round from those of the other.
		gaps = [[self._gap(spec.blocks * turn / segments + shift) for turn in range(segments)] for shift in (0.0, 0.5)]
		turns = [(cos(2 * pi * turn / segments), sin(2 * pi * turn / segments)) for turn in range(segments)]

		surface = Surface(crease_deg=TESSELLATION.crease_deg)
		rings = []
		for point in self._section(spec, foot, wall):
			# The crown bends the flat tread, more the rounder the tyre is.
			radius = point.y - WHEEL.crown * spec.width * spec.roundness * (point.x / half) ** 2 * self._eased(
				point.y, start=wall, end=spec.radius
			)
			groove = self._groove(spec, point)
			shoulder = 0.0
			if spec.blocks:
				shoulder = (
					WHEEL.block_depth
					* spec.width
					* self._eased(abs(point.x), start=WHEEL.block_from * half, end=WHEEL.block_full * half)
					* self._eased(
						point.y,
						start=spec.radius - WHEEL.block_reach * height,
						end=spec.radius - WHEEL.block_reach * height / 2,
					)
				)
			ring = []
			for (across, up), gap in zip(turns, gaps[point.x > 0]):
				depth = groove + shoulder * gap
				reach = radius - point.ny * depth
				ring.append(surface.vertex(frame.point(point.x - point.nx * depth, reach * up, reach * across)))
			rings.append(ring)
		for index, ring in enumerate(rings):
			surface.bridge(ring, rings[(index + 1) % len(rings)])
		self.geometry.add(f"{spec.name}-tyre", surface, Finish.MATTE_BLACK)

	def _section(self, spec: WheelSpec, foot: float, wall: float) -> list[PathPoint]:
		"""The smooth section of the tyre in (axial, radius), from the disc out over the tread and back."""
		half = spec.width / 2
		bead = WHEEL.bead * half
		edge = WHEEL.bead_edge * half
		shoulder = max(spec.roundness * half, edge)
		outline = self.geometry.paths.rounded(
			[
				(-bead, foot, edge),
				(-half, wall, edge),
				(-half, spec.radius, shoulder),
				(half, spec.radius, shoulder),
				(half, wall, edge),
				(bead, foot, edge),
			]
		)
		return self.geometry.paths.densified(outline, WHEEL.section_step * spec.width)

	def _groove(self, spec: WheelSpec, point: PathPoint) -> float:
		"""How far a point of the section is pushed in by a groove."""
		# Only the tread has grooves, not the bead that lies under it at the same place along the axle.
		if not spec.grooves or point.ny <= 0 or point.y < (spec.radius + spec.disc_radius) / 2:
			return 0.0
		pitch = WHEEL.groove_band * spec.width / spec.grooves
		nearest = min(abs(point.x - (index - (spec.grooves - 1) / 2) * pitch) for index in range(spec.grooves))
		return (
			WHEEL.groove_depth
			* spec.width
			* self._eased(
				nearest, start=WHEEL.groove_mouth * spec.width / 2, end=WHEEL.groove_floor * spec.width / 2
			)
		)

	def _gap(self, position: float) -> float:
		"""1 in a gap between two blocks and 0 on a block, at a position counted in blocks."""
		from_middle = abs(position % 1.0 - 0.5)
		half = WHEEL.gap / 2
		return self._eased(from_middle, start=half + WHEEL.gap_ease / 2, end=half - WHEEL.gap_ease / 2)

	def _eased(self, value: float, *, start: float, end: float) -> float:
		return float(self.geometry.fields.eased(value, start=start, end=end))

	def _rim(self, spec: WheelSpec, frame: Frame) -> None:
		"""The raised outside of the disc, from the web on one face round to the web on the other."""
		half = spec.width / 2
		disc = spec.disc_radius
		web, lip = WHEEL.web * half, WHEEL.lip * half
		inner, foot, head = (share * disc for share in (WHEEL.web_radius, WHEEL.dish_foot, WHEEL.dish_head))
		bend, edge = WHEEL.dish_bend * disc, WHEEL.rim_edge * half
		corners: list[Corner] = [
			(-web, inner, 0),
			(-web, foot, bend),
			(-lip, head, bend),
			(-lip, disc, edge),
			(lip, disc, edge),
			(lip, head, bend),
			(web, foot, bend),
			(web, inner, 0),
		]
		self.geometry.add(f"{spec.name}-disc-rim", self._turned(frame, corners), spec.disc_finish)

	def _web(self, spec: WheelSpec, frame: Frame, face: str) -> None:
		"""The flat ring between hub and rim, with the holes in a ring round its middle."""
		half = spec.width / 2
		web = WHEEL.web * half
		inner = (WHEEL.hub_radius + WHEEL.hub_foot) * spec.disc_radius
		outer = WHEEL.web_radius * spec.disc_radius
		ring = (inner + outer) / 2
		# The holes leave a space for the valve between two of them.
		angles = [radians(WHEEL.valve_angle_deg) + 2 * pi * (index + 0.5) / spec.holes for index in range(spec.holes)]
		bore = Bore(radius=spec.hole_radius, chamfer=WHEEL.hole_lip * half, depth=WHEEL.hole_depth * web)
		cut = self.geometry.perforations.build(
			self._circle(outer),
			[(ring * cos(angle), ring * sin(angle)) for angle in angles],
			bore,
			onto=Plane(Frame(frame.origin + frame.u * web, frame.v, frame.w, frame.u)),
			openings=[self._circle(inner)],
		)
		self.geometry.add(f"{spec.name}-disc-web-{face}", cut.sheet, spec.disc_finish)
		if spec.holes:
			self.geometry.add(f"{spec.name}-disc-holes-{face}", cut.floors, Finish.MATTE_BLACK)

	def _circle(self, radius: float) -> list[tuple[float, float]]:
		"""A circle whose points meet the vertices of the lathed parts beside it."""
		points = self.geometry.paths.circle((0.0, 0.0), radius, segments=TESSELLATION.lathe_segments)
		return [(point.x, point.y) for point in points]

	def _hub(self, spec: WheelSpec, frame: Frame, face: str) -> None:
		half = spec.width / 2
		web = WHEEL.web * half
		radius = WHEEL.hub_radius * spec.disc_radius
		fillet = WHEEL.hub_foot * spec.disc_radius
		corners: list[Corner] = [
			(web, radius + fillet, 0),
			(web, radius, fillet),
			(WHEEL.hub_face * half, radius, WHEEL.hub_edge * half),
			(WHEEL.hub_face * half, 0.0, 0),
		]
		self.geometry.add(f"{spec.name}-hub-{face}", self._turned(frame, corners), spec.disc_finish)

	def _cap(self, spec: WheelSpec, frame: Frame, face: str) -> None:
		half = spec.width / 2
		radius = WHEEL.cap_radius * spec.disc_radius
		seat = WHEEL.hub_face * half
		dome = self.geometry.paths.domed(
			end=seat + WHEEL.cap_rise * radius,
			radius=radius,
			edge=WHEEL.cap_edge * radius,
			dome=WHEEL.cap_dome * radius,
		)
		profile = [PathPoint(seat - WHEEL.root * half, radius, 0.0, 1.0), *dome]
		self.geometry.add(f"{spec.name}-cap-{face}", self.geometry.lathes.build(frame, profile), Finish.SATIN_STEEL)

	def _valve(self, spec: WheelSpec, frame: Frame) -> None:
		"""A short stem with a steel cap, standing out of the web near the tyre."""
		half = spec.width / 2
		root = WHEEL.root * half
		angle = radians(WHEEL.valve_angle_deg)
		reach = WHEEL.valve_radius * spec.disc_radius
		origin = frame.origin + (frame.v * cos(angle) + frame.w * sin(angle)) * reach
		axis = Frame(origin, frame.u, frame.v, frame.w)
		edge = WHEEL.valve_edge * spec.width
		top = (WHEEL.lip + WHEEL.stem_reach) * half
		self._pin(
			f"{spec.name}-valve-stem",
			axis,
			(WHEEL.web * half - root, top),
			WHEEL.stem_radius * spec.width,
			edge,
			Finish.MATTE_BLACK,
		)
		self._pin(
			f"{spec.name}-valve-cap",
			axis,
			(top - root, top + WHEEL.valve_cap_length * half),
			WHEEL.valve_cap_radius * spec.width,
			edge,
			Finish.SATIN_STEEL,
		)

	def _pin(
		self, name: str, axis: Frame, span: tuple[float, float], radius: float, edge: float, finish: Finish
	) -> None:
		"""A solid cylinder with eased ends along the axis."""
		start, end = span
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		self.geometry.add(name, self._turned(axis, corners, segments=WHEEL.valve_segments), finish)
