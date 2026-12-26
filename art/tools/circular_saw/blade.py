"""The saw blade: a very flat cone of steel with hooked teeth, round gullets, carbide tips and slots."""

from __future__ import annotations

from math import asin, atan2, cos, hypot, pi, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import ARBOR, BLADE


class Blade:
	"""Lays the flat outline on the cone. u reads rightward, v is up and w comes toward the camera.

	The shading of the face leans in two wedges, as the light lies on a real blade, which is ground hollow.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._frame = Frame(
			Vector((ARBOR.x, ARBOR.y, ARBOR.z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		self._slope = tan(radians(BLADE.dish_deg))

	def build(self) -> None:
		for name, surface, finish in (
			("blade", self._plate(), Finish.SATIN_STEEL),
			("blade-carbide", self._carbides(), Finish.SATIN_ALUMINIUM),
			("blade-line", self._line(), Finish.DARK_PRINT),
		):
			part = self.geometry.add(name, surface, finish)
			# Its mirror image is a dark patch on the shoe.
			part.visible_glossy = False

	def _fall(self, reach: float) -> float:
		"""How far the face lies behind the flat of the flange at this distance from the axis."""
		return max(reach - BLADE.flat_radius, 0.0) * self._slope

	def _polar(self, angle: float, reach: float) -> tuple[float, float]:
		return (reach * cos(angle), reach * sin(angle))

	def _tooth_angle(self, index: int) -> float:
		return radians(BLADE.phase_deg) + 2 * pi * index / BLADE.teeth

	def _placed(self, index: int, corner: tuple[float, float, float]) -> tuple[float, float, float]:
		"""A corner of one tooth, given behind its tip and below the radius, as (u, v, fillet)."""
		behind, below, fillet = corner
		return (*self._polar(self._tooth_angle(index) + behind / BLADE.radius, BLADE.radius - below), fillet)

	def _outline(self) -> list[tuple[float, float]]:
		"""The rim counterclockwise: the teeth, and in four of the gullets a slot with a round end."""
		corners = [self._placed(index, corner) for index in range(BLADE.teeth) for corner in BLADE.tooth]
		rim = [(point.x, point.y) for point in self.geometry.paths.rounded(corners)]
		for index in BLADE.slot_teeth:
			rim = self._slotted(rim, self._tooth_angle(index) + BLADE.slot_behind / BLADE.radius)
		return rim

	def _slotted(self, rim: list[tuple[float, float]], angle: float) -> list[tuple[float, float]]:
		"""The rim with the stretch across one slot replaced by the slot."""
		out_u, out_v = cos(angle), sin(angle)

		def beside(point: tuple[float, float]) -> tuple[float, float]:
			"""Distance along the slot's middle line and to its side, counterclockwise positive."""
			return (point[0] * out_u + point[1] * out_v, point[1] * out_u - point[0] * out_v)

		half = BLADE.slot_half
		across = [index for index, point in enumerate(rim) if beside(point)[0] > 0 and abs(beside(point)[1]) < half]
		before, after = rim[across[0] - 1], rim[(across[-1] + 1) % len(rim)]

		def mouth(outer: tuple[float, float], inner: tuple[float, float], side: float) -> float:
			"""How far out along the slot the rim crosses one of its walls."""
			(first_along, first_side), (second_along, second_side) = beside(outer), beside(inner)
			share = (side - first_side) / (second_side - first_side)
			return first_along + (second_along - first_along) * share

		def at(along: float, side: float) -> tuple[float, float]:
			return (along * out_u - side * out_v, along * out_v + side * out_u)

		enter = mouth(before, rim[across[0]], -half)
		leave = mouth(rim[across[-1]], after, half)
		neck = asin(half / BLADE.eye_radius)
		slot = [at(enter, -half)]
		# Round the end from the one wall to the other, the long way.
		for step in range(BLADE.eye_segments + 1):
			turn = -neck - (2 * pi - 2 * neck) * step / BLADE.eye_segments
			slot.append(at(BLADE.eye_reach + BLADE.eye_radius * cos(turn), BLADE.eye_radius * sin(turn)))
		slot.append(at(leave, half))
		if across[-1] - across[0] != len(across) - 1:
			raise RuntimeError("A slot lies across the start of the rim")
		return rim[: across[0]] + slot + rim[across[-1] + 1 :]

	def _clear(self, point: tuple[float, float]) -> bool:
		"""Whether a point of a ring lies away from every slot."""
		for index in BLADE.slot_teeth:
			angle = self._tooth_angle(index) + BLADE.slot_behind / BLADE.radius
			along = point[0] * cos(angle) + point[1] * sin(angle)
			side = point[1] * cos(angle) - point[0] * sin(angle)
			if along < 0:
				continue
			if hypot(along - BLADE.eye_reach, side) < BLADE.eye_radius + BLADE.ring_room:
				return False
			if along > BLADE.eye_reach and abs(side) < BLADE.slot_half + BLADE.ring_room:
				return False
		return True

	def _plate(self) -> Surface:
		outline = self._outline()
		points = list(outline)
		for radius in BLADE.rings:
			for step in range(BLADE.segments):
				point = self._polar(2 * pi * step / BLADE.segments, radius)
				if self._clear(point):
					points.append(point)
		flat, _, triangles, _, _, _ = delaunay_2d_cdt(
			[Vector(point) for point in points], [], [list(range(len(outline)))], 1, BLADE.merge
		)

		surface = Surface()
		half = BLADE.thickness / 2
		for side in (1.0, -1.0):
			ring = [self._on_cone(surface, (point.x, point.y), side * half, side) for point in flat]
			for triangle in triangles:
				surface.face([ring[index] for index in triangle])
		# The rim runs counterclockwise, so outward lies to the right of the way.
		for start, end in zip(outline, outline[1:] + outline[:1]):
			du, dv = end[0] - start[0], end[1] - start[1]
			length = hypot(du, dv)
			if length == 0:
				continue
			normal = self._frame.direction(dv / length, -du / length, 0.0)
			surface.face(
				[
					surface.vertex(self._frame.point(u, v, w - self._fall(hypot(u, v))), normal)
					for (u, v), w in ((start, -half), (end, -half), (end, half), (start, half))
				]
			)
		return surface

	def _on_cone(self, surface: Surface, point: tuple[float, float], height: float, side: float) -> int:
		"""A vertex at this height over the cone, facing toward side."""
		u, v = point
		reach = hypot(u, v)
		slope = self._slope if reach > BLADE.flat_radius + BLADE.merge else 0.0
		lean_u, lean_v = (slope * u / reach, slope * v / reach) if slope else (0.0, 0.0)
		share = min(max((reach - BLADE.flat_radius) / BLADE.fan_ramp, 0.0), 1.0)
		wedge = BLADE.fan_lean * share * share * (3 - 2 * share) * cos(2 * (atan2(v, u) - radians(BLADE.fan_deg)))
		normal = self._frame.direction(side * lean_u, side * lean_v + wedge, side)
		return surface.vertex(self._frame.point(u, v, height - self._fall(reach)), normal)

	def _carbides(self) -> Surface:
		surface = Surface()
		half = BLADE.carbide_thickness / 2
		for index in range(BLADE.teeth):
			corners = [self._placed(index, corner) for corner in BLADE.carbide]
			outline: list[PathPoint] = self.geometry.paths.rounded(corners)
			middle = sum(hypot(u, v) for u, v, _ in corners) / len(corners)
			# The face leans about the middle of the tip, so that the tip stays where it is.
			center_u = sum(u for u, _, _ in corners) / len(corners)
			center_v = sum(v for _, v, _ in corners) / len(corners)
			toward = (self._frame.w + self._frame.v * BLADE.carbide_lean).normalized()
			upward = (self._frame.v - self._frame.w * BLADE.carbide_lean).normalized()
			pivot = self._frame.point(center_u, center_v, -self._fall(middle))
			seat = Frame(pivot - self._frame.u * center_u - upward * center_v, self._frame.u, upward, toward)
			surface.merge(
				self.geometry.slabs.build(seat, outline, span=(-half, half), bevel=BLADE.carbide_edge)
			)
		return surface

	def _line(self) -> Surface:
		surface = Surface()
		inner, width = BLADE.line
		height = BLADE.thickness / 2 + TESSELLATION.print_lift
		rings = [
			[
				self._on_cone(surface, self._polar(2 * pi * step / BLADE.segments, radius), height, 1.0)
				for step in range(BLADE.segments)
			]
			for radius in (inner, inner + width)
		]
		surface.bridge(rings[0], rings[1])
		return surface
