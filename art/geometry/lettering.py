"""Printed text, bars and dots on flat and cylindrical surfaces."""

from __future__ import annotations

from math import cos, pi, sin
from pathlib import Path

import bpy  # noqa: I001  (must load before mathutils)
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt, interpolate_bezier

from .constants import TESSELLATION, TOLERANCE, TYPEFACE
from .sheets import Sheets
from .surface import Surface
from .types import Frame, Plane, Sheet, Wrapping


class Lettering:
	"""Lays out markings as thin sheets just above a surface.

	Sizes are cap heights, so the result does not depend on the font's metrics.
	Text is centred on its anchor in both directions unless another alignment is
	given.
	"""

	def __init__(self, sheets: Sheets, font_path: str | None = None) -> None:
		self.sheets = sheets
		self.font = self._load(font_path)
		self._cap_units: float | None = None

	def _load(self, font_path: str | None):
		"""The requested font, or else the grotesque bundled with Blender."""
		if font_path:
			return bpy.data.fonts.load(font_path)
		bundled = Path(bpy.utils.resource_path("LOCAL")) / "datafiles" / "fonts" / TYPEFACE.file
		try:
			return bpy.data.fonts.load(str(bundled))
		except RuntimeError as error:
			print(f"font: cannot load {bundled}, using the built in font ({error})", flush=True)
			return None

	def flat(self, text: str, *, frame: Frame, cap_height: float, align: str = "center") -> Surface:
		"""Text on a plane. The frame u axis reads rightward, v is up and w faces the viewer."""
		return self._on_plane(self._text(text, cap_height, align), frame)

	def filled(self, text: str, *, cap_height: float, align: str) -> Sheet:
		"""The triangulated letters, with x rightward and y upward from the middle of the capitals."""
		return self._text(text, cap_height, align)

	def bar(self, *, frame: Frame, width: float, height: float) -> Surface:
		return self._on_plane(self._rectangle(width, height), frame)

	def dot(self, *, frame: Frame, radius: float, segments: int) -> Surface:
		points = [
			(radius * cos(2 * pi * index / segments), radius * sin(2 * pi * index / segments))
			for index in range(segments)
		]
		return self._on_plane((points, [list(range(segments))]), frame)

	def wrapped(
		self,
		text: str,
		*,
		frame: Frame,
		radius: float,
		axial: float,
		angle: float,
		cap_height: float,
	) -> Surface:
		"""Text running around a cylinder whose axis is the frame u axis.

		The baseline follows increasing angle and the top of each letter points
		toward the low end of the axis.
		"""
		sheet = self.sheets.sliced(self._text(text, cap_height, "center"), step=TESSELLATION.print_step)
		return self._on_cylinder(sheet, frame, radius=radius, axial=axial, angle=angle)

	def along(
		self,
		text: str,
		*,
		frame: Frame,
		radius: float,
		axial: float,
		angle: float,
		cap_height: float,
		align: str = "center",
	) -> Surface:
		"""Text running along a cylinder whose axis is the frame u axis.

		The baseline follows the axis and the top of each letter points toward
		increasing angle, which is where angle places the middle of the capitals.
		"""
		points, faces = self._text(text, cap_height, align)
		# The wrapping takes u around the cylinder and v toward the low end of the axis.
		turned = ([(y, -x) for x, y in points], faces)
		onto = Wrapping(frame=frame, radius=radius, axial=axial, angle=angle)
		step, offset = onto.columns
		return self.sheets.placed(
			self.sheets.sliced(turned, step=step, offset=offset), onto, height=TESSELLATION.print_lift
		)

	def wrapped_bar(
		self,
		*,
		frame: Frame,
		radius: float,
		axial: float,
		angle: float,
		around: float,
		along: float,
	) -> Surface:
		"""A rectangle with its width around the cylinder and its height along the axis."""
		sheet = self.sheets.sliced(self._rectangle(around, along), step=TESSELLATION.print_step)
		return self._on_cylinder(sheet, frame, radius=radius, axial=axial, angle=angle)

	def _on_plane(self, sheet: Sheet, frame: Frame) -> Surface:
		return self.sheets.placed(sheet, Plane(frame), height=TESSELLATION.print_lift)

	def _on_cylinder(self, sheet: Sheet, frame: Frame, *, radius: float, axial: float, angle: float) -> Surface:
		onto = Wrapping(frame=frame, radius=radius, axial=axial, angle=angle)
		return self.sheets.placed(sheet, onto, height=TESSELLATION.print_lift)

	def _rectangle(self, width: float, height: float) -> Sheet:
		x, y = width / 2, height / 2
		return ([(-x, -y), (x, -y), (x, y), (-x, y)], [[0, 1, 2, 3]])

	def _text(self, text: str, cap_height: float, align: str) -> Sheet:
		if self._cap_units is None:
			capital = [point for contour in self._contours("H") for point in contour]
			self._cap_units = max(y for _, y in capital) - min(y for _, y in capital)
		contours = self._emboldened(self._contours(text), self._cap_units * TYPEFACE.embolden)
		points, faces = self._filled(contours)
		if not faces:
			raise RuntimeError(f"The font produced no faces for {text!r}")
		scale = cap_height / self._cap_units
		low = min(x for x, _ in points)
		high = max(x for x, _ in points)
		anchor = {"left": low, "center": (low + high) / 2, "right": high}[align]
		placed = [((x - anchor) * scale, y * scale - cap_height / 2) for x, y in points]
		return (placed, faces)

	def _contours(self, text: str) -> list[list[tuple[float, float]]]:
		"""Closed outlines of a string at font size 1, through a temporary text object."""
		curve = bpy.data.curves.new("lettering", "FONT")
		curve.body = text
		curve.size = 1.0
		curve.align_x = "LEFT"
		curve.align_y = "BOTTOM_BASELINE"
		if self.font is not None:
			curve.font = self.font
		holder = bpy.data.objects.new("lettering", curve)
		bpy.context.scene.collection.objects.link(holder)
		depsgraph = bpy.context.evaluated_depsgraph_get()
		outline = holder.to_curve(depsgraph)
		contours = [self._flattened(spline) for spline in outline.splines]
		holder.to_curve_clear()
		bpy.data.objects.remove(holder)
		bpy.data.curves.remove(curve)
		return [contour for contour in contours if len(contour) >= 3]

	def _flattened(self, spline) -> list[tuple[float, float]]:
		if spline.type == "BEZIER":
			knots = spline.bezier_points
			raw = []
			for index, start in enumerate(knots):
				end = knots[(index + 1) % len(knots)]
				segment = interpolate_bezier(
					start.co, start.handle_right, end.handle_left, end.co, TYPEFACE.curve_steps
				)
				raw.extend((point.x, point.y) for point in segment[:-1])
		else:
			raw = [(point.co.x, point.co.y) for point in spline.points]
		contour: list[tuple[float, float]] = []
		for x, y in raw:
			if not contour or max(abs(x - contour[-1][0]), abs(y - contour[-1][1])) > TYPEFACE.contour_merge:
				contour.append((x, y))
		while len(contour) > 1 and max(abs(contour[0][0] - contour[-1][0]), abs(contour[0][1] - contour[-1][1])) <= TYPEFACE.contour_merge:
			contour.pop()
		return contour

	def _emboldened(self, contours: list, amount: float) -> list:
		"""Grows the filled area by amount on every side, to stand in for a heavier weight."""
		if amount <= 0:
			return contours
		area = sum(
			start[0] * end[1] - end[0] * start[1]
			for contour in contours
			for start, end in zip(contour, contour[1:] + contour[:1])
		)
		# Outer outlines dominate the area, so its sign gives the winding direction.
		side = 1.0 if area < 0 else -1.0
		grown = []
		for contour in contours:
			moved = []
			for index, (x, y) in enumerate(contour):
				before = contour[index - 1]
				after = contour[(index + 1) % len(contour)]
				incoming = Vector((x - before[0], y - before[1])).normalized()
				outgoing = Vector((after[0] - x, after[1] - y)).normalized()
				first = Vector((-incoming.y, incoming.x))
				miter = first + Vector((-outgoing.y, outgoing.x))
				miter = miter.normalized() if miter.length > TOLERANCE.point else first
				reach = amount / max(TYPEFACE.miter_floor, miter.dot(first))
				moved.append((x + miter.x * reach * side, y + miter.y * reach * side))
			grown.append(moved)
		return grown

	def _filled(self, contours: list) -> Sheet:
		"""Triangulates the outlines with the nonzero winding rule.

		Variable fonts keep overlapping outlines, which an even and odd fill
		would punch out as holes.
		"""
		corners: list[Vector] = []
		edges: list[tuple[int, int]] = []
		for contour in contours:
			first = len(corners)
			corners.extend(Vector(point) for point in contour)
			edges.extend((first + index, first + (index + 1) % len(contour)) for index in range(len(contour)))
		points, _, triangles, _, _, _ = delaunay_2d_cdt(corners, edges, [], 0, TOLERANCE.point)
		segments = [(corners[start], corners[end]) for start, end in edges]
		kept = []
		for triangle in triangles:
			a, b, c = (points[index] for index in triangle)
			if abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) < TOLERANCE.area:
				continue
			if self._winding((a + b + c) / 3.0, segments) != 0:
				kept.append(list(triangle))
		return ([(point.x, point.y) for point in points], kept)

	def _winding(self, point: Vector, segments: list) -> int:
		count = 0
		for start, end in segments:
			side = (end.x - start.x) * (point.y - start.y) - (point.x - start.x) * (end.y - start.y)
			if start.y <= point.y < end.y and side > 0:
				count += 1
			elif end.y <= point.y < start.y and side < 0:
				count -= 1
		return count
