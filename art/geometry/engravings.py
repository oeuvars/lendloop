"""Text cut into a wrapped sheet, with walls down to a flat floor."""

from __future__ import annotations

from math import ceil, floor, hypot

from .lettering import Lettering
from .sheets import Sheets
from .surface import Surface
from .types import Engraved, Loop, Sheet, Wrapping


class Engravings:
	"""Cuts lines of text into a sheet bent around a cylinder.

	The caller leaves the outlines open in its sheet and adds the cut, which
	closes them from below and takes the dark fill.
	"""

	def __init__(self, sheets: Sheets, lettering: Lettering) -> None:
		self.sheets = sheets
		self.lettering = lettering

	def along(
		self,
		text: str,
		*,
		onto: Wrapping,
		anchor: tuple[float, float],
		cap_height: float,
		depth: float,
	) -> Engraved:
		"""Text running along the cylinder axis toward its high end.

		anchor is the (u, v) of the left end of the line at the middle of the
		capitals, and the top of each letter points toward increasing u.
		"""
		points, faces = self.lettering.filled(text, cap_height=cap_height, align="left")
		letters: Sheet = (
			[(anchor[0] + y, anchor[1] - x) for x, y in points],
			[self._counterclockwise(points, face) for face in faces],
		)
		step, offset = onto.columns
		loops = [self._split(loop, step=step, offset=offset) for loop in self._boundary(letters)]
		bed = self.sheets.sliced(letters, step=step, offset=offset)
		cut = self.sheets.placed(bed, onto, height=-depth)
		for loop in loops:
			self._walls(cut, loop, onto=onto, depth=depth)
		return Engraved(loops=loops, cut=cut)

	def _counterclockwise(self, points: list[tuple[float, float]], face: list[int]) -> list[int]:
		(ax, ay), (bx, by), (cx, cy) = (points[index] for index in face)
		return face if (bx - ax) * (cy - ay) - (cx - ax) * (by - ay) > 0 else face[::-1]

	def _boundary(self, letters: Sheet) -> list[Loop]:
		"""Closed outlines of the triangles, each running with its letter on the left."""
		points, faces = letters
		edges = {(face[index - 1], face[index]) for face in faces for index in range(len(face))}
		following: dict[int, list[int]] = {}
		for start, end in edges:
			if (end, start) not in edges:
				following.setdefault(start, []).append(end)
		loops = []
		while following:
			first = current = next(iter(following))
			loop = []
			while True:
				loop.append(points[current])
				ends = following[current]
				onward = ends.pop()
				if not ends:
					del following[current]
				current = onward
				if current == first:
					break
			loops.append(loop)
		return loops

	def _split(self, loop: Loop, *, step: float, offset: float) -> Loop:
		"""Adds a point wherever an edge crosses a column of the cylinder, so the walls follow it."""
		result = []
		for start, end in zip(loop, loop[1:] + loop[:1]):
			result.append(start)
			low, high = sorted((start[0], end[0]))
			crossings = [
				offset + column * step
				for column in range(floor((low - offset) / step) + 1, ceil((high - offset) / step))
			]
			for u in crossings if end[0] > start[0] else reversed(crossings):
				share = (u - start[0]) / (end[0] - start[0])
				result.append((u, start[1] + (end[1] - start[1]) * share))
		return result

	def _walls(self, cut: Surface, loop: Loop, *, onto: Wrapping, depth: float) -> None:
		for start, end in zip(loop, loop[1:] + loop[:1]):
			du, dv = end[0] - start[0], end[1] - start[1]
			length = hypot(du, dv)
			if length == 0:
				continue
			# The wall faces into its letter, which lies to the left of the edge.
			corners = [(start, 0.0), (end, 0.0), (end, -depth), (start, -depth)]
			cut.face(
				[
					cut.vertex(onto.point(u, v, height), onto.direction(u, -dv / length, du / length, 0.0))
					for (u, v), height in corners
				]
			)
