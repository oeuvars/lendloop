"""The motor housing: one barrel with its grilles, a part line and a domed rear."""

from __future__ import annotations

from math import pi, radians

from geometry import Geometry
from geometry.types import Bore, PathPoint, Wrapping
from materials.types import Finish

from .axis import Axis
from .constants import BARREL, ENGRAVING, GRILLE, PART_LINE


class Barrel:
	"""The off-white body."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._front()
		self._motor()
		self._rear()

	def _front(self) -> None:
		radius = BARREL.radius
		self._turned(
			"barrel-front",
			self.geometry.paths.rounded(
				[
					(0.0, radius - PART_LINE.depth, 0),
					(0.0, radius, PART_LINE.edge),
					(BARREL.sheet_span[0], radius, 0),
				],
				closed=False,
			),
		)

	def _motor(self) -> None:
		"""The stretch with the grilles, one sheet all the way around."""
		radius = BARREL.radius
		# The seam of the sheet lies under the barrel, between the two grilles.
		onto = Wrapping(self.axis.bore, radius=radius, angle=pi / 2)
		front, rear = BARREL.sheet_span
		around = pi * radius
		last = BARREL.part_x - GRILLE.pitch
		middle = last - (GRILLE.along - 1) / 2 * GRILLE.pitch
		holes = []
		# The flanks lie a quarter turn to either side of the top.
		for side in (-1.0, 1.0):
			holes += self.geometry.perforations.grid(
				(side * around / 2, -middle), pitch=GRILLE.pitch, columns=GRILLE.around, rows=GRILLE.along
			)
		# Angle zero of the barrel, which faces -Y, is a quarter turn below the start of the sheet.
		rating = self.geometry.engravings.along(
			ENGRAVING.text,
			onto=onto,
			anchor=((radians(ENGRAVING.angle_deg) - onto.angle) * radius, -ENGRAVING.start_x),
			cap_height=ENGRAVING.cap_height,
			depth=ENGRAVING.depth,
		)
		panel = self.geometry.perforations.build(
			[(-around, -rear), (around, -rear), (around, -front), (-around, -front)],
			holes,
			Bore(radius=GRILLE.radius, chamfer=GRILLE.chamfer, depth=GRILLE.depth),
			onto=onto,
			openings=rating.loops,
		)
		self.geometry.add("engraved-rating", rating.cut, Finish.DARK_PRINT)
		self.geometry.add("barrel", panel.sheet, Finish.OFF_WHITE_PLASTIC)
		self.geometry.add("grille-floors", panel.floors, Finish.MATTE_BLACK)

	def _rear(self) -> None:
		radius = BARREL.radius
		floor = radius - PART_LINE.depth
		before, after = BARREL.part_x - PART_LINE.width / 2, BARREL.part_x + PART_LINE.width / 2
		paths = self.geometry.paths
		self._turned(
			"barrel-part",
			paths.rounded(
				[(BARREL.sheet_span[1], radius, 0), (before, radius, PART_LINE.edge), (before, floor, 0)],
				closed=False,
			),
		)
		cap = paths.rounded(
			[(before, floor, 0), (after, floor, 0), (after, radius, PART_LINE.edge), (after + BARREL.cap_land, radius, 0)],
			closed=False,
		)
		cap += paths.domed(end=BARREL.end, radius=radius, edge=BARREL.rear_edge, dome=BARREL.dome)
		self._turned("barrel-rear", cap)

	def _turned(self, name: str, profile: list[PathPoint]) -> None:
		self.geometry.add(name, self.geometry.lathes.build(self.axis.bore, profile), Finish.OFF_WHITE_PLASTIC)
