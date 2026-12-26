"""The 18 V battery block that the cordless tools share, in the look of the drill's."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import BATTERY
from .types import BatterySpec


class Battery:
	"""An off-white part on a black one with a shadow gap, print and charge dots on both flanks and a button."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# u along X, v along Y and w up.
		self._plan = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)

	def build(self, spec: BatterySpec) -> None:
		self._shells(spec)
		for side in (-1.0, 1.0):
			self._flank(spec, side)
		self._release(spec)

	def _shells(self, spec: BatterySpec) -> None:
		scale = spec.scale
		bottom, top = spec.span_z
		split = top - spec.upper
		gap, edge, gap_edge = BATTERY.gap * scale, BATTERY.edge * scale, BATTERY.gap_edge * scale
		corner = BATTERY.corner * scale
		for name, span, bevel, finish in (
			("battery-lower", (bottom, split - gap), (edge, gap_edge), Finish.MATTE_BLACK),
			("battery-upper", (split, top), (gap_edge, edge), Finish.OFF_WHITE_PLASTIC),
		):
			self._add(name, self._outline(spec, inset=0.0, corner=corner), span, bevel, finish)
		# The core shows in the gap and reaches past the top, where it closes the seat of the block.
		inset, reach = BATTERY.core_inset * scale, BATTERY.core_reach * scale
		self._add(
			"battery-core",
			self._outline(spec, inset=inset, corner=corner - inset),
			(split - gap - reach, top + reach),
			BATTERY.core_edge * scale,
			Finish.MATTE_BLACK,
		)

	def _outline(self, spec: BatterySpec, *, inset: float, corner: float) -> list[PathPoint]:
		(front, rear), (low, high) = spec.span_x, spec.span_y
		return self.geometry.paths.box(
			((front + rear) / 2, (low + high) / 2), (rear - front - 2 * inset, high - low - 2 * inset), corner
		)

	def _add(
		self,
		name: str,
		outline: list[PathPoint],
		span: tuple[float, float],
		bevel: float | tuple[float, float],
		finish: Finish,
	) -> None:
		surface = self.geometry.slabs.build(self._plan, outline, span=span, bevel=bevel)
		# Black blocks over a metal plate would mirror in it as dirt.
		self.geometry.add(name, surface, finish).visible_glossy = finish is not Finish.MATTE_BLACK

	def _flank(self, spec: BatterySpec, side: float) -> None:
		"""Voltage at the left and charge dots at the right, as seen from that side. side is -1 for low Y."""
		scale = spec.scale
		(front, rear), (low, high) = spec.span_x, spec.span_y
		name = "near" if side < 0 else "far"
		rightward = Vector((-side, 0.0, 0.0))
		face = Frame(
			Vector(((front + rear) / 2, low if side < 0 else high, spec.span_z[0] + BATTERY.content_rise * scale)),
			rightward,
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, side, 0.0)),
		)
		half = (rear - front) / 2 - BATTERY.content_inset * scale
		label = Frame(face.point(-half, 0.0, 0.0), face.u, face.v, face.w)
		self.geometry.add(
			f"battery-voltage-{name}",
			self.geometry.lettering.flat(
				BATTERY.label, frame=label, cap_height=BATTERY.label_height * scale, align="left"
			),
			Finish.LIGHT_PRINT,
		)
		count, lit = BATTERY.dots
		radius = BATTERY.dot_radius * scale
		for index in range(count):
			across = half - radius - (count - 1 - index) * BATTERY.dot_pitch * scale
			spot = Frame(face.point(across, 0.0, 0.0), face.u, face.v, face.w)
			self.geometry.add(
				f"battery-dot-{name}-{index}",
				self.geometry.lettering.dot(frame=spot, radius=radius, segments=BATTERY.dot_segments),
				Finish.GREEN_LAMP if index < lit else Finish.DARK_LENS,
			)

	def _release(self, spec: BatterySpec) -> None:
		scale, end = spec.scale, spec.release_end
		(front, rear), (low, high) = spec.span_x, spec.span_y
		# Extrudes a face outline (across, height) out of the end of the block.
		face = Frame(
			Vector((rear if end > 0 else front, (low + high) / 2, spec.span_z[0] + BATTERY.content_rise * scale)),
			Vector((0.0, end, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((end, 0.0, 0.0)),
		)
		paths = self.geometry.paths
		width, height = (measure * scale for measure in BATTERY.release)
		groove, corner = BATTERY.release_groove * scale, BATTERY.release_corner * scale
		rim, rise = (measure * scale for measure in BATTERY.release_frame)
		sink, back = BATTERY.release_sink * scale, BATTERY.release_back_edge * scale
		opening = paths.box((0.0, 0.0), (width + 2 * groove, height + 2 * groove), corner + groove)
		outer = groove + rim
		self.geometry.add(
			"battery-release-frame",
			self.geometry.slabs.build(
				face,
				paths.box((0.0, 0.0), (width + 2 * outer, height + 2 * outer), corner + outer),
				span=(-sink, rise),
				bevel=(back, rise),
				end_pockets=[
					Pocket(opening, depth=rise - BATTERY.groove_floor * scale, lip=BATTERY.groove_lip * scale)
				],
			),
			Finish.MATTE_BLACK,
		)
		self.geometry.add(
			"battery-release",
			self.geometry.slabs.build(
				face,
				paths.box((0.0, 0.0), (width, height), corner),
				span=(-sink, BATTERY.release_proud * scale),
				bevel=(back, BATTERY.release_edge * scale),
			),
			Finish.MATTE_BLACK,
		)
