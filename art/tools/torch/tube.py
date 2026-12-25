"""Battery tube with the window for the control plate, the end cap and the rating."""

from __future__ import annotations

from math import pi

from geometry import Geometry
from geometry.types import PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import CAP, PART_LINE, PLATE, TUBE
from .edge import Edge


class Tube:
	"""The off-white tube and the black cap behind it."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis
		self._edge = Edge(axis.wrapping)

	def build(self) -> None:
		self._window()
		self._rear()
		self._cap()
		self._rating()

	def _outline(self) -> list[PathPoint]:
		"""The window as (axial, arc across)."""
		front, rear = PLATE.span
		paths = self.geometry.paths
		box = paths.box(
			((front + rear) / 2, 0.0),
			(rear - front + 2 * PLATE.groove, PLATE.width + 2 * PLATE.groove),
			PLATE.corner + PLATE.groove,
		)
		return self.axis.leaned(paths.densified(box, PLATE.outline_spacing))

	def _window(self) -> None:
		"""The tube around the plate: one wrapped sheet, then walls down to a floor."""
		sheets = self.geometry.sheets
		outline = self._outline()
		edge = PLATE.window_edge
		hole = [(point.y + point.ny * edge, -(point.x + point.nx * edge)) for point in outline]
		front, rear = TUBE.window_span
		around = pi * TUBE.radius
		sheet = sheets.triangulated([(-around, -rear), (around, -rear), (around, -front), (-around, -front)], [hole])
		surface = sheets.wrapped(sheet, self.axis.wrapping)
		self._edge.build(
			surface,
			outline,
			radius=edge,
			height=0.0,
			outward=1.0,
			foot=lambda point: self.axis.wrapping.point(point.y, -point.x, -PLATE.window_depth),
		)
		self.geometry.add("tube", surface, Finish.OFF_WHITE_PLASTIC)

		floor = sheets.triangulated([(point.y, -point.x) for point in outline], [])
		step, offset = self.axis.wrapping.columns
		self.geometry.add(
			"window-floor",
			sheets.placed(
				sheets.sliced(floor, step=step, offset=offset), self.axis.wrapping, height=-PLATE.window_depth
			),
			Finish.MATTE_BLACK,
		)

	def _rear(self) -> None:
		floor = TUBE.radius - PART_LINE.depth
		self._turned(
			"tube-end",
			self.geometry.paths.rounded(
				[
					(TUBE.window_span[1], TUBE.radius, 0),
					(TUBE.end, TUBE.radius, PART_LINE.edge),
					(TUBE.end, floor, 0),
				],
				closed=False,
			),
			Finish.OFF_WHITE_PLASTIC,
		)

	def _cap(self) -> None:
		front, end = CAP.span
		floor = TUBE.radius - PART_LINE.depth
		profile = self.geometry.paths.rounded(
			[
				(TUBE.end, floor, 0),
				(front, floor, 0),
				(front, TUBE.radius, CAP.front_edge),
				(front + CAP.land, TUBE.radius, 0),
			],
			closed=False,
		)
		profile += self.geometry.paths.domed(end=end, radius=TUBE.radius, edge=CAP.edge, dome=CAP.dome)
		self._turned("end-cap", profile, Finish.MATTE_BLACK)

	def _turned(self, name: str, profile: list[PathPoint], finish: Finish) -> None:
		self.geometry.add(name, self.geometry.lathes.build(self.axis.frame, profile), finish)

	def _rating(self) -> None:
		self.geometry.add(
			"rating",
			self.geometry.lettering.along(
				TUBE.rating,
				frame=self.axis.frame,
				radius=TUBE.radius,
				axial=TUBE.rating_x,
				angle=self.axis.plate_angle,
				cap_height=TUBE.rating_height,
				align="left",
			),
			Finish.DARK_PRINT,
		)
