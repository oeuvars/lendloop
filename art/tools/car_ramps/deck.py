"""The deck: two flat panels of grip holes and the bend between them."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Bore, Corner, Frame, Plane
from materials.types import Finish

from .constants import DECK, RAMP
from .profile import DeckProfile


class Deck:
	"""A crowned sheet of steel. Every hole has a lip that stands up round it."""

	def __init__(self, geometry: Geometry, profile: DeckProfile) -> None:
		self.geometry = geometry
		self._profile = profile

	def build(self, name: str, origin: Vector) -> None:
		level_first = DECK.level_first
		panels = (
			("slope", self._profile.slope(origin), self._profile.slope_length, DECK.first, DECK.slope_rows),
			("level", self._profile.level(origin), self._profile.level_length, level_first, DECK.level_rows),
		)
		for panel, frame, length, first, rows in panels:
			self._panel(f"{name}-deck-{panel}", frame, length, self._holes(first, rows))
		self._bend(f"{name}-deck-bend", origin)

	def _holes(self, first: float, rows: int) -> list[tuple[float, float]]:
		"""Rows of three and of two in turn, as (along, across)."""
		centers = []
		for row in range(rows):
			count = 3 - row % 2
			centers += [
				(first + row * DECK.along, (column - (count - 1) / 2) * DECK.across) for column in range(count)
			]
		return centers

	def _columns(self) -> list[float]:
		"""Positions across the deck where its panels and its bend share their vertices."""
		half = RAMP.inner + DECK.seat
		return [half * (2 * index / DECK.columns - 1) for index in range(DECK.columns + 1)]

	def _panel(self, name: str, frame: Frame, length: float, centers: list[tuple[float, float]]) -> None:
		columns = self._columns()
		outline = [(0.0, across) for across in reversed(columns)] + [(length, across) for across in columns]
		bore = Bore(radius=DECK.radius, chamfer=DECK.chamfer, depth=DECK.depth)
		cut = self.geometry.perforations.build(outline, centers, bore, onto=Plane(frame))
		self.geometry.add(name, self._crowned(cut.sheet, frame), Finish.SATIN_STEEL)
		self.geometry.add(f"{name}-holes", self._crowned(cut.floors, frame), Finish.MATTE_BLACK)
		for index, (along, across) in enumerate(centers):
			seat = frame.point(along, across, self._height(across))
			self._lip(f"{name}-lip-{index}", Frame(seat, frame.w, frame.u, frame.v))

	def _height(self, across: float) -> float:
		half = RAMP.inner + DECK.seat
		return DECK.crown * (1 - (across / half) ** 2)

	def _lean(self, across: float) -> Vector:
		"""What the crown adds to the normal of the flat sheet."""
		half = RAMP.inner + DECK.seat
		return Vector((0.0, 2 * DECK.crown * across / half**2, 0.0))

	def _crowned(self, surface: Surface, frame: Frame) -> Surface:
		"""Lifts a flat sheet into the crown and leans its normals with it."""
		for index, position in enumerate(surface.vertices):
			across = (position - frame.origin).dot(frame.v)
			surface.vertices[index] = position + frame.w * self._height(across)
			surface.normals[index] = (surface.normals[index] + self._lean(across)).normalized()
		return surface

	def _lip(self, name: str, axis: Frame) -> None:
		inner = DECK.radius + DECK.chamfer
		outer = inner + DECK.lip_width
		corners: list[Corner] = [
			(0.0, outer, 0),
			(DECK.lip, outer - DECK.lip_width / 3, DECK.lip_edge),
			(DECK.lip, inner, DECK.lip_edge),
			(-DECK.chamfer, inner - DECK.chamfer, 0),
		]
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _bend(self, name: str, origin: Vector) -> None:
		surface = Surface()
		rows = []
		for step in range(DECK.bend_steps + 1):
			point, normal = self._profile.bend(step / DECK.bend_steps)
			rows.append(
				[
					surface.vertex(
						origin + point + Vector((0.0, across, 0.0)) + normal * self._height(across),
						(normal + self._lean(across)).normalized(),
					)
					for across in self._columns()
				]
			)
		for first, second in zip(rows, rows[1:]):
			surface.bridge(first, second, closed=False)
		self.geometry.add(name, surface, Finish.SATIN_STEEL)
