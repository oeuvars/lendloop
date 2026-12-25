"""Control plate on the tube, the slider in its slot and their labels."""

from __future__ import annotations

from math import asin, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Grip, PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import PLATE, TUBE
from .edge import Edge


class Plate:
	"""A black plate that curves with the tube. Only the floor of its slot and the slider are flat."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis
		self._edge = Edge(axis.wrapping)

	def build(self) -> None:
		self._plate()
		self._slider()
		self._labels()

	@property
	def _slot(self) -> tuple[float, float]:
		"""Front and rear of the slot, in the middle of the plate."""
		length = PLATE.slider[0] + PLATE.travel + 2 * PLATE.slot_clearance
		middle = sum(PLATE.span) / 2
		return middle - length / 2, middle + length / 2

	@property
	def _floor(self) -> float:
		"""Height of the flat floor of the slot above the axis."""
		return TUBE.radius + PLATE.proud - PLATE.slot_depth

	def _arc(self, across: float) -> float:
		"""Arc across the tube at which the face stands a distance to the side of its middle."""
		return TUBE.radius * asin(across / (TUBE.radius + PLATE.proud))

	def _on_floor(self, point: PathPoint) -> Vector:
		"""The point of the slot floor under a point of the slot's mouth."""
		across = (TUBE.radius + PLATE.proud) * sin(point.y / TUBE.radius)
		return self.axis.plate().point(point.x, across, self._floor)

	def _plate(self) -> None:
		paths = self.geometry.paths
		sheets = self.geometry.sheets
		front, rear = PLATE.span
		outline = self.axis.leaned(
			paths.densified(
				paths.box(((front + rear) / 2, 0.0), (rear - front, PLATE.width), PLATE.corner), PLATE.outline_spacing
			)
		)
		slot_front, slot_rear = self._slot
		slot = paths.densified(
			paths.box(
				((slot_front + slot_rear) / 2, 0.0),
				(slot_rear - slot_front, PLATE.slider[1] + 2 * PLATE.slot_clearance),
				PLATE.slider_corner + PLATE.slot_clearance,
			),
			PLATE.outline_spacing,
		)
		# The same slot in arc across the face, where its ends lean like the ends of the plate.
		mouth = self.axis.leaned([PathPoint(point.x, self._arc(point.y), point.nx, point.ny) for point in slot])
		rim = [(point.x - point.nx * PLATE.edge, point.y - point.ny * PLATE.edge) for point in outline]
		lip = [(point.x + point.nx * PLATE.slot_lip, point.y + point.ny * PLATE.slot_lip) for point in mouth]
		sheet = sheets.triangulated(
			[(across, -along) for along, across in rim],
			[[(across, -along) for along, across in lip]],
		)
		step, offset = self.axis.wrapping.columns
		surface = sheets.placed(
			sheets.sliced(sheet, step=step, offset=offset), self.axis.wrapping, height=PLATE.proud
		)

		self._edge.build(
			surface,
			outline,
			radius=PLATE.edge,
			height=PLATE.proud,
			outward=-1.0,
			foot=lambda point: self.axis.wrapping.point(point.y, -point.x, -PLATE.window_depth),
		)
		plate = self.axis.plate()
		self._edge.build(
			surface,
			mouth,
			radius=PLATE.slot_lip,
			height=PLATE.proud,
			outward=1.0,
			foot=self._on_floor,
		)
		self.geometry.add("control-plate", surface, Finish.MATTE_BLACK)

		floor = Surface()
		up = plate.direction(0.0, 0.0, 1.0)
		floor.face([floor.vertex(self._on_floor(point), up) for point in mouth])
		self.geometry.add("slot-floor", floor, Finish.MATTE_BLACK)

	def _slider(self) -> None:
		"""Shown at off, against the rear end of its slot."""
		length, width = PLATE.slider
		middle = self._slot[1] - PLATE.slot_clearance - length / 2
		self.geometry.add(
			"slider",
			self.geometry.sliders.build(
				self.axis.plate(),
				center=(middle, 0.0),
				size=(length, width),
				span=(self._floor, TUBE.radius + PLATE.proud + PLATE.slider_height),
				corner=PLATE.slider_corner,
				edge=PLATE.slider_edge,
				grip=Grip(PLATE.grip_lines, PLATE.grip_pitch, PLATE.grip_line, PLATE.grip_depth),
			),
			Finish.ORANGE_PLASTIC,
		)

	def _labels(self) -> None:
		for name, text, zone in (("label-on", "on", PLATE.span[0]), ("label-off", "off", self._slot[1])):
			self.geometry.add(
				name,
				self.geometry.lettering.along(
					text,
					frame=self.axis.frame,
					radius=TUBE.radius + PLATE.proud,
					axial=zone + PLATE.label_inset,
					angle=self.axis.plate_angle,
					cap_height=PLATE.label_height,
					align="left",
				),
				Finish.LIGHT_PRINT,
			)
