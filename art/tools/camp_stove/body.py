"""The off-white moulding: two shells with a part line, the hole for the pan, the bed of the lid and the grille."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, Perforated, Pocket, Section
from materials.types import Finish

from .constants import BODY, FRONT, GRILLE, PART_LINE
from .front import Front
from .lid import Lid
from .pan import Pan


class Body:
	"""Skins the leaning walls and cuts the openings into the flat of the top and of the front."""

	def __init__(self, geometry: Geometry, front: Front, pan: Pan, lid: Lid) -> None:
		self.geometry = geometry
		self._front = front
		self._pan = pan
		self._lid = lid

	def build(self) -> None:
		half = PART_LINE.gap / 2
		lower = self._shell(BODY.bottom, PART_LINE.height - half, bevel=(BODY.bottom_edge, PART_LINE.edge))
		upper = self._shell(PART_LINE.height + half, BODY.top, bevel=(PART_LINE.edge, BODY.top_edge))
		top = self._opened_top(upper)
		face = self._opened_front(upper)
		core = self._shell(
			PART_LINE.height - PART_LINE.overlap,
			PART_LINE.height + PART_LINE.overlap,
			bevel=PART_LINE.edge / 4,
			behind=PART_LINE.depth,
		)
		for name, surface, finish in (
			("body-lower", lower, Finish.OFF_WHITE_PLASTIC),
			("body-upper", upper, Finish.OFF_WHITE_PLASTIC),
			("body-core", core, Finish.OFF_WHITE_PLASTIC),
			("body-top", top.sheet, Finish.OFF_WHITE_PLASTIC),
			("body-top-dark", top.floors, Finish.MATTE_BLACK),
			("body-front", face.sheet, Finish.OFF_WHITE_PLASTIC),
			("body-front-dark", face.floors, Finish.MATTE_BLACK),
		):
			self.geometry.add(name, surface, finish)

	def _shell(
		self, start: float, end: float, *, bevel: float | tuple[float, float], behind: float = 0.0
	) -> Surface:
		"""The walls between two heights, behind the skin by the given depth, closed at both ends."""
		sections = []
		for z in (start, end):
			inset = self._front.inset(z) + behind
			frame = Frame(
				Vector((0.0, 0.0, z)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
			)
			outline = self.geometry.paths.box(
				(0.0, 0.0),
				(2 * (BODY.half_length - inset), 2 * (BODY.half_depth - inset)),
				BODY.corner - inset,
			)
			sections.append(Section(frame, outline))
		return self.geometry.lofts.build(sections, bevel=bevel)

	def _opened_top(self, shell: Surface) -> Perforated:
		"""The flat of the top, with the hole that the pan sits in and the bed of the lid."""
		frame = Frame(
			Vector((0.0, 0.0, BODY.top)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		# The flat is one face, whose middle lies in this rectangle.
		span = ((-BODY.corner, -BODY.corner), (BODY.corner, BODY.corner))
		return self.geometry.solids.recess(shell, frame, span=span, pockets=[self._pan.hole(), self._lid.bed()])

	def _opened_front(self, shell: Surface) -> Perforated:
		"""The flat of the front wall, with the holes of the grille."""
		frame = self._front.frame(0.0, FRONT.center_z)
		span = ((-BODY.corner, -BODY.top), (BODY.corner, BODY.top))
		return self.geometry.solids.recess(shell, frame, span=span, pockets=self._grille())

	def _grille(self) -> list[Pocket]:
		return [
			Pocket(
				self.geometry.paths.circle(center, GRILLE.radius, segments=GRILLE.segments),
				depth=GRILLE.depth,
				lip=GRILLE.lip,
			)
			for center in self.geometry.perforations.grid(
				(GRILLE.center_x, 0.0), pitch=GRILLE.pitch, columns=GRILLE.columns, rows=GRILLE.rows
			)
		]
