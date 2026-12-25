"""Battery with its print, charge dots and release button."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .axis import Axis
from .constants import BATTERY


class Battery:
	"""The block the handle stands on."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._shells()
		for side in (1.0, -1.0):
			self._flank(side)
		self._release()

	def _shells(self) -> None:
		paths = self.geometry.paths
		slabs = self.geometry.slabs
		center = (BATTERY.center_x, 0.0)
		outline = paths.box(center, BATTERY.plan, BATTERY.corner)
		for name, span, bevel, finish in (
			("battery-lower", BATTERY.lower_span, (BATTERY.edge, BATTERY.gap_edge), Finish.MATTE_BLACK),
			("battery-upper", BATTERY.upper_span, (BATTERY.gap_edge, BATTERY.edge), Finish.OFF_WHITE_PLASTIC),
		):
			self.geometry.add(name, slabs.build(self.axis.plan, outline, span=span, bevel=bevel), finish)
		length, width = BATTERY.plan
		inset = BATTERY.core_inset
		core = paths.box(center, (length - 2 * inset, width - 2 * inset), BATTERY.corner - inset)
		self.geometry.add(
			"battery-core",
			slabs.build(
				self.axis.plan,
				core,
				span=(BATTERY.lower_span[1] - BATTERY.core_reach, BATTERY.upper_span[0] + BATTERY.core_reach),
				bevel=BATTERY.core_edge,
			),
			Finish.MATTE_BLACK,
		)

	def _flank(self, side: float) -> None:
		"""Voltage at the left and charge dots at the right, as seen from that side."""
		name = "near" if side > 0 else "far"
		face = self.axis.flank(side, BATTERY.plan[1] / 2)
		middle = side * BATTERY.center_x
		height = BATTERY.content_z
		label = Frame(face.point(middle - BATTERY.content_half, height, 0.0), face.u, face.v, face.w)
		self.geometry.add(
			f"battery-voltage-{name}",
			self.geometry.lettering.flat(BATTERY.label, frame=label, cap_height=BATTERY.label_height, align="left"),
			Finish.LIGHT_PRINT,
		)
		count, lit = BATTERY.dots
		radius = BATTERY.dot_radius
		for index in range(count):
			across = middle + BATTERY.content_half - radius - (count - 1 - index) * BATTERY.dot_pitch
			spot = Frame(face.point(across, height, 0.0), face.u, face.v, face.w)
			self.geometry.add(
				f"battery-dot-{name}-{index}",
				self.geometry.lettering.dot(frame=spot, radius=radius, segments=BATTERY.dot_segments),
				Finish.GREEN_LAMP if index < lit else Finish.DARK_LENS,
			)

	def _release(self) -> None:
		# Extrudes a face outline (across, height) toward -X, out of the front of the battery.
		front = Frame(Vector((0, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)), Vector((-1, 0, 0)))
		face = -(BATTERY.center_x - BATTERY.plan[0] / 2)
		paths = self.geometry.paths
		center = (0.0, BATTERY.content_z)
		width, height = BATTERY.release
		groove, corner = BATTERY.release_groove, BATTERY.release_corner
		rim, rise = BATTERY.release_frame
		opening = paths.box(center, (width + 2 * groove, height + 2 * groove), corner + groove)
		outer = groove + rim
		self.geometry.add(
			"battery-release-frame",
			self.geometry.slabs.build(
				front,
				paths.box(center, (width + 2 * outer, height + 2 * outer), corner + outer),
				span=(face - BATTERY.release_sink, face + rise),
				bevel=(BATTERY.release_back_edge, rise),
				end_pockets=[Pocket(opening, depth=rise - BATTERY.groove_floor, lip=BATTERY.groove_lip)],
			),
			Finish.MATTE_BLACK,
		)
		self.geometry.add(
			"battery-release",
			self.geometry.slabs.build(
				front,
				paths.box(center, BATTERY.release, corner),
				span=(face - BATTERY.release_sink, face + BATTERY.release_proud),
				bevel=(BATTERY.release_back_edge, BATTERY.release_edge),
			),
			Finish.MATTE_BLACK,
		)
