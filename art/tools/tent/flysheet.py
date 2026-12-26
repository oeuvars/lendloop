"""The four panels of cloth, their lining, seams and hem."""

from __future__ import annotations

from math import pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .arc import PoleArc
from .arch import DoorArch
from .canopy import Canopy
from .constants import CLOTH, DOOR, SIDES


class Flysheet:
	"""One panel to each side with the door cut out of the front one, a welt on every ridge and a hem."""

	def __init__(self, geometry: Geometry, arc: PoleArc, canopy: Canopy, arch: DoorArch) -> None:
		self.geometry = geometry
		self._arc = arc
		self._canopy = canopy
		self._arch = arch

	def build(self) -> None:
		hem = self._arc.tau_at(CLOTH.hem)
		rows = [hem + (CLOTH.apex - hem) * row / CLOTH.rows for row in range(CLOTH.rows + 1)]
		# Closer columns toward the ridges, where the normals turn.
		columns = [sin(pi / 2 * (2 * column / CLOTH.columns - 1)) for column in range(CLOTH.columns + 1)]
		for panel in SIDES:
			if panel == "front":
				self._panel(panel, self._round_the_door(hem))
				left, right = (self._arch.place(*self._arch.at(share))[0] for share in (0.0, 1.0))
				self._hem(f"{panel}-left", panel, (-1.0, left), hem)
				self._hem(f"{panel}-right", panel, (right, 1.0), hem)
			else:
				self._panel(panel, [[(u, tau) for u in columns] for tau in rows])
				self._hem(panel, panel, (-1.0, 1.0), hem)
			ridge = [self._canopy.point(panel, 1.0, tau)[0] for tau in rows]
			self._welt(f"fly-seam-{panel}", ridge, CLOTH.seam)

	def _round_the_door(self, hem: float) -> list[list[tuple[float, float]]]:
		"""Rows of places from the line of the door out to the ridges, so that the cut runs along mesh edges."""
		shares = [column / DOOR.columns for column in range(DOOR.columns + 1)]
		inner = [self._arch.place(*self._arch.at(share)) for share in shares]
		outer = [self._outline(share, hem) for share in shares]
		return [
			[
				tuple(a + (b - a) * row / DOOR.rows for a, b in zip(near, far))
				for near, far in zip(inner, outer)
			]
			for row in range(DOOR.rows + 1)
		]

	def _outline(self, share: float, hem: float) -> tuple[float, float]:
		"""Up the left ridge, across the point at the top and down the right ridge."""
		side = DOOR.ridge_share
		if share <= side:
			return -1.0, hem + (CLOTH.apex - hem) * share / side
		if share >= 1.0 - side:
			return 1.0, hem + (CLOTH.apex - hem) * (1.0 - share) / side
		return 2.0 * (share - side) / (1.0 - 2.0 * side) - 1.0, CLOTH.apex

	def _panel(self, panel: str, places: list[list[tuple[float, float]]]) -> None:
		"""The outer cloth and behind it the lining, which is what one sees through the door."""
		cloth, lining = Surface(), Surface()
		rings: tuple[list[list[int]], list[list[int]]] = ([], [])
		for row in places:
			points = [self._canopy.point(panel, u, tau) for u, tau in row]
			rings[0].append([cloth.vertex(position, normal) for position, normal in points])
			rings[1].append(
				[lining.vertex(position - normal * CLOTH.lining, -normal) for position, normal in points]
			)
		for surface, own in zip((cloth, lining), rings):
			for first, second in zip(own, own[1:]):
				surface.bridge(first, second, closed=False)
		self.geometry.add(f"fly-{panel}", cloth, Finish.COATED_FABRIC)
		self.geometry.add(f"lining-{panel}", lining, Finish.COATED_FABRIC)

	def _hem(self, name: str, panel: str, reach: tuple[float, float], tau: float) -> None:
		start, end = reach
		steps = CLOTH.columns
		points = [self._canopy.point(panel, start + (end - start) * step / steps, tau)[0] for step in range(steps + 1)]
		self._welt(f"fly-hem-{name}", points, CLOTH.hem_radius)

	def _welt(self, name: str, points: list[Vector], radius: float) -> None:
		"""A thin round welt, half sunk into the cloth along a run of its points."""
		line = self.geometry.bends.through(points)
		self.geometry.add(name, self.geometry.sweeps.round(line, radius), Finish.COATED_FABRIC)
