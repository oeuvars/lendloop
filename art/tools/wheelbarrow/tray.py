"""The pressed tray and its rolled edge."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import TRAY
from .shape import TrayShape


class Tray:
	"""One sheet: up the outside, over the edge and down the inside, with a tube rolled round the edge."""

	def __init__(self, geometry: Geometry, shape: TrayShape) -> None:
		self.geometry = geometry
		self._shape = shape

	def build(self) -> None:
		self._shell()
		self._rim()

	def _shell(self) -> None:
		surface = Surface()
		outer = [self._ring(surface, level, inner=False) for level in self._shape.levels()]
		inner = [self._ring(surface, level, inner=True) for level in reversed(self._shape.levels(inner=True))]
		rings = outer + inner
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		for ring, facing in ((outer[0], -1.0), (inner[-1], 1.0)):
			surface.face([surface.vertex(surface.vertices[index], Vector((0.0, 0.0, facing))) for index in ring])
		self.geometry.add("tray-shell", surface, Finish.OFF_WHITE_PLASTIC)

	def _ring(self, surface: Surface, level: float, *, inner: bool) -> list[int]:
		"""The outline of one skin at a height, with the normals of the skin."""
		shape = self._shape
		front, back, flank = (shape.reach(wall, level, inner=inner) for wall in ("front", "back", "flank"))
		outline = self.geometry.paths.box(
			((back - front) / 2, 0.0), (front + back, 2 * flank), shape.corner(level, inner=inner)
		)
		# The floor is level, where the skins have no slope.
		floor = level <= shape.levels(inner=inner)[0]
		ring = []
		for point in outline:
			if floor:
				normal = Vector((0.0, 0.0, -1.0))
			else:
				along, across = abs(point.nx), abs(point.ny)
				lean = (
					along * shape.slope("front" if point.nx < 0 else "back", level, inner=inner)
					+ across * shape.slope("flank", level, inner=inner)
					+ (1 - along - across) * shape.corner_slope(level, inner=inner)
				)
				normal = Vector((point.nx, point.ny, -lean)).normalized()
			ring.append(surface.vertex(Vector((point.x, point.y, level)), -normal if inner else normal))
		return ring

	def _rim(self) -> None:
		"""The edge of the sheet rolled into a tube, which runs round and meets itself."""
		level = TRAY.rim_level
		front, back, flank = (
			(self._shape.reach(wall, level) + self._shape.reach(wall, level, inner=True)) / 2
			for wall in ("front", "back", "flank")
		)
		corner = self._shape.corner(level) - TRAY.thickness / 2
		plan = ((-front, -flank), (back, -flank), (back, flank), (-front, flank))
		line = self.geometry.bends.line(
			[(Vector((x, y, level)), corner) for x, y in plan],
			spacing=TRAY.rim_spacing,
			closed=True,
		)
		self.geometry.add("tray-rim", self.geometry.sweeps.round(line, TRAY.rim_radius), Finish.OFF_WHITE_PLASTIC)
