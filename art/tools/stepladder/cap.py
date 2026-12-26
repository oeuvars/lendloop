"""The cap, the plate under it and the rating."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import CAP, PLATE
from .leans import Leans


class Cap:
	"""An off-white cap with a grip slot and tool holes, over a black plate that holds the stiles."""

	def __init__(self, geometry: Geometry, leans: Leans) -> None:
		self.geometry = geometry
		self._leans = leans

	def build(self) -> None:
		self._plate()
		self._neck()
		self._skirt()
		self._line()
		self._lid()
		self._rating()

	def _plate(self) -> None:
		self.geometry.add(
			"cap-plate",
			self.geometry.slabs.build(
				self._leans.plan(),
				self.geometry.paths.box((0.0, 0.0), PLATE.size, PLATE.corner),
				span=(PLATE.bottom, PLATE.top),
				bevel=PLATE.edge,
			),
			Finish.MATTE_BLACK,
		)

	def _neck(self) -> None:
		"""Fills the shadow gap, so that the cap rests on something."""
		self.geometry.add(
			"cap-plate-neck",
			self.geometry.slabs.build(
				self._leans.plan(),
				self._inset(PLATE.size, PLATE.corner, PLATE.neck_inset),
				span=(PLATE.top - PLATE.neck_sink, CAP.bottom + PLATE.neck_sink),
				bevel=PLATE.neck_edge,
			),
			Finish.MATTE_BLACK,
		)

	def _inset(self, size: tuple[float, float], corner: float, inset: float) -> list[PathPoint]:
		"""A rounded rectangle in plan that stands back by inset from one of the given size and corner."""
		return self.geometry.paths.box((0.0, 0.0), (size[0] - 2 * inset, size[1] - 2 * inset), corner - inset)

	def _skirt(self) -> None:
		"""The part of the cap under the part line, which carries the rating."""
		self.geometry.add(
			"cap",
			self.geometry.slabs.build(
				self._leans.plan(),
				self._inset(CAP.size, CAP.corner, 0.0),
				span=(CAP.bottom, CAP.line - CAP.line_width / 2),
				bevel=(CAP.bottom_edge, CAP.line_edge),
			),
			Finish.OFF_WHITE_PLASTIC,
		)

	def _line(self) -> None:
		"""The floor of the part line."""
		self.geometry.add(
			"cap-line",
			self.geometry.slabs.build(
				self._leans.plan(),
				self._inset(CAP.size, CAP.corner, CAP.line_inset),
				span=(CAP.line - CAP.line_width, CAP.line + CAP.line_width),
				bevel=CAP.floor_edge,
			),
			Finish.MATTE_BLACK,
		)

	def _openings(self) -> list[Pocket]:
		"""The grip slot and the tool holes on both sides of it."""
		paths = self.geometry.paths
		slot = Pocket(
			paths.box((0.0, 0.0), CAP.slot, CAP.slot[1] / 2), depth=CAP.recess_depth, lip=CAP.slot_lip
		)
		columns, rows = CAP.holes
		holes = [
			Pocket(
				paths.circle(center, CAP.hole_radius, segments=CAP.hole_segments),
				depth=CAP.recess_depth,
				lip=CAP.hole_lip,
			)
			for x in (-CAP.hole_x, CAP.hole_x)
			for center in self.geometry.perforations.grid(
				(x, 0.0), pitch=CAP.hole_pitch, columns=columns, rows=rows
			)
		]
		return [slot, *holes]

	def _lid(self) -> None:
		"""The part of the cap over the part line, with the slot and the holes."""
		foot = CAP.line + CAP.line_width / 2
		lid = self.geometry.add(
			"cap-top",
			self.geometry.slabs.build(
				self._leans.plan(),
				self._inset(CAP.size, CAP.corner, 0.0),
				span=(foot, CAP.top),
				bevel=(CAP.line_edge, CAP.top_edge),
				end_pockets=self._openings(),
			),
			Finish.OFF_WHITE_PLASTIC,
		)
		# Below the lips the slot and the holes are black.
		lid.data.materials.append(self.geometry.materials.finish(Finish.MATTE_BLACK))
		half_width = CAP.size[0] / 2 - CAP.top_edge
		half_depth = CAP.size[1] / 2 - CAP.top_edge
		for polygon in lid.data.polygons:
			# The outer walls share these heights, so only what lies well inside them counts.
			inside = abs(polygon.center.x) < half_width and abs(polygon.center.y) < half_depth
			below_lip = CAP.top - polygon.center.z > CAP.hole_lip * CAP.dark_from
			if inside and below_lip and polygon.center.z > foot + CAP.line_edge:
				polygon.material_index = 1

	def _rating(self) -> None:
		middle = (CAP.bottom + CAP.bottom_edge + CAP.line - CAP.line_width / 2 - CAP.line_edge) / 2
		origin = Vector((0.0, -CAP.size[1] / 2, middle + CAP.rating_rise))
		face = Frame(origin, Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))
		self.geometry.add(
			"rating",
			self.geometry.lettering.flat(CAP.rating, frame=face, cap_height=CAP.rating_height),
			Finish.DARK_PRINT,
		)
