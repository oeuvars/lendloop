"""The box under the lid with its seam, hinges and feet."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Section
from materials.types import Finish

from .constants import BODY, FEET, HINGE, LID


class Case:
	"""Walls that lean in toward the foot, a proud band round the top and a black gasket in the seam."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._walls()
		self._band()
		self._seam()
		for side, sign in (("left", 0), ("right", 1)):
			self._hinge(f"hinge-{side}", HINGE.places[sign])
		for row, depth in (("front", -1.0), ("back", 1.0)):
			for side, across in (("left", -1.0), ("right", 1.0)):
				self._foot(f"foot-{row}-{side}", across * FEET.places[0], depth * FEET.places[1])

	def _level(self, z: float, outline: list[PathPoint]) -> Section:
		frame = Frame(Vector((0.0, 0.0, z)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)))
		return Section(frame, outline)

	def _walls(self) -> None:
		width, depth = BODY.top
		foot = self.geometry.paths.box((0.0, 0.0), (width - 2 * BODY.draft, depth - 2 * BODY.draft), BODY.corner)
		top = self.geometry.paths.box((0.0, 0.0), BODY.top, BODY.corner)
		sections = [self._level(BODY.foot, foot), self._level(BODY.rim, top)]
		surface = self.geometry.lofts.build(sections, bevel=(BODY.lower_edge, BODY.upper_edge))
		self.geometry.add("case-walls", surface, Finish.OFF_WHITE_PLASTIC)

	def _prism(self, name: str, grow: float, span: tuple[float, float], edge: float, finish: Finish) -> None:
		"""A level slab whose outline is that of the top of the body, grown on every side."""
		width, depth = BODY.top
		outline = self.geometry.paths.box((0.0, 0.0), (width + 2 * grow, depth + 2 * grow), BODY.corner + grow)
		frame = self._level(0.0, outline).frame
		self.geometry.add(name, self.geometry.slabs.build(frame, outline, span=span, bevel=edge), finish)

	def _band(self) -> None:
		span = (BODY.rim - BODY.band, BODY.rim)
		self._prism("case-band", BODY.band_proud, span, BODY.band_edge, Finish.OFF_WHITE_PLASTIC)

	def _seam(self) -> None:
		span = (BODY.rim - BODY.band_edge, LID.foot + LID.lower_edge)
		reach = (LID.size[0] - BODY.top[0]) / 2 - BODY.seam_setback
		self._prism("case-seam", reach, span, BODY.band_edge / 2, Finish.MATTE_BLACK)

	def _hinge(self, name: str, x: float) -> None:
		half = HINGE.length / 2
		profile = self.geometry.paths.rounded(
			[(-half, 0.0, 0), (-half, HINGE.radius, HINGE.edge), (half, HINGE.radius, HINGE.edge), (half, 0.0, 0)],
			closed=False,
		)
		axis = Vector((1.0, 0.0, 0.0))
		up = Vector((0.0, 0.0, 1.0))
		frame = Frame(Vector((x, LID.size[1] / 2, LID.foot)), axis, up, axis.cross(up))
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)

	def _foot(self, name: str, x: float, y: float) -> None:
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, FEET.radius, FEET.edge),
				(FEET.height, FEET.radius, FEET.edge),
				(FEET.height, 0.0, 0),
			],
			closed=False,
		)
		up = Vector((0.0, 0.0, 1.0))
		side = Vector((1.0, 0.0, 0.0))
		frame = Frame(Vector((x, y, 0.0)), up, side, up.cross(side))
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
