"""Sheets perforated with round holes, flat or wrapped around a cylinder."""

from __future__ import annotations

from math import cos, hypot, pi, sin

from .constants import PERFORATION
from .sheets import Sheets
from .surface import Surface
from .types import Bore, Loop, Perforated, Plane, Wrapping


class Perforations:
	"""Cuts holes with a chamfered rim, a wall and a floor into a sheet."""

	def __init__(self, sheets: Sheets) -> None:
		self.sheets = sheets

	def grid(
		self, center: tuple[float, float], *, pitch: float, columns: int, rows: int
	) -> list[tuple[float, float]]:
		"""Hole centres of a square grid, as (u, v)."""
		return [
			(center[0] + (column - (columns - 1) / 2) * pitch, center[1] + (row - (rows - 1) / 2) * pitch)
			for row in range(rows)
			for column in range(columns)
		]

	def build(
		self,
		outline: list[tuple[float, float]],
		centers: list[tuple[float, float]],
		bore: Bore,
		*,
		onto: Plane | Wrapping,
		openings: list[Loop] | None = None,
	) -> Perforated:
		"""The sheet bounded by outline with a hole at every centre.

		openings are further outlines to leave open, for the caller to close.

		A whole section of a barrel is a rectangle as wide as the circumference.
		No hole may cross the outline or another hole.
		"""
		rim = bore.radius + bore.chamfer
		self._check(outline, centers, rim)
		segments = PERFORATION.segments
		turns = [(cos(2 * pi * step / segments), sin(2 * pi * step / segments)) for step in range(segments)]
		rims = [[(u + rim * x, v + rim * y) for x, y in turns] for u, v in centers]
		flat = self.sheets.triangulated(outline, rims + (openings or []))
		if isinstance(onto, Wrapping):
			sheet = self.sheets.wrapped(flat, onto)
		else:
			sheet = self.sheets.placed(flat, onto)

		floors = Surface()
		# The chamfer faces the middle of the hole and out of the sheet in equal parts.
		slant = 0.5**0.5
		for center in centers:

			def ring(surface: Surface, radius: float, height: float, lean: float, rise: float) -> list[int]:
				return [
					surface.vertex(
						onto.point(center[0] + radius * x, center[1] + radius * y, height),
						onto.direction(center[0] + radius * x, -x * lean, -y * lean, rise),
					)
					for x, y in turns
				]

			sheet.bridge(
				ring(sheet, rim, 0.0, slant, slant), ring(sheet, bore.radius, -bore.chamfer, slant, slant)
			)
			split = -min(bore.depth, bore.chamfer + PERFORATION.lit_wall)
			sheet.bridge(ring(sheet, bore.radius, -bore.chamfer, 1.0, 0.0), ring(sheet, bore.radius, split, 1.0, 0.0))
			if split > -bore.depth:
				floors.bridge(
					ring(floors, bore.radius, split, 1.0, 0.0), ring(floors, bore.radius, -bore.depth, 1.0, 0.0)
				)
			floors.face(ring(floors, bore.radius, -bore.depth, 0.0, 1.0))
		return Perforated(sheet=sheet, floors=floors)

	def _check(self, outline: list[tuple[float, float]], centers: list[tuple[float, float]], rim: float) -> None:
		for index, (u, v) in enumerate(centers):
			for other_u, other_v in centers[index + 1 :]:
				if hypot(u - other_u, v - other_v) <= 2 * rim:
					raise ValueError(f"Holes at ({u:.3f}, {v:.3f}) and ({other_u:.3f}, {other_v:.3f}) overlap")
			for start, end in zip(outline, outline[1:] + outline[:1]):
				along = (end[0] - start[0], end[1] - start[1])
				length = along[0] ** 2 + along[1] ** 2
				share = 0.0 if length == 0 else ((u - start[0]) * along[0] + (v - start[1]) * along[1]) / length
				share = min(1.0, max(0.0, share))
				if hypot(u - start[0] - along[0] * share, v - start[1] - along[1] * share) <= rim:
					raise ValueError(f"The hole at ({u:.3f}, {v:.3f}) crosses the outline")
