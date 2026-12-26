"""The black groundsheet with its raised edge."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .arc import PoleArc
from .canopy import Canopy
from .constants import CLOTH, FLOOR, SIDES


class Floor:
	"""A shallow tray inside the flysheet whose edge shows over the sill of the door and under the hem."""

	def __init__(self, geometry: Geometry, arc: PoleArc, canopy: Canopy) -> None:
		self.geometry = geometry
		self._arc = arc
		self._canopy = canopy

	def build(self) -> None:
		hem = self._arc.tau_at(CLOTH.hem)
		points, outward = [], []
		for panel in SIDES:
			for step in range(FLOOR.columns):
				position, normal = self._canopy.point(panel, 2 * step / FLOOR.columns - 1, hem)
				flat = Vector((normal.x, normal.y, 0.0)).normalized()
				spot = position - flat * FLOOR.inset
				from_corner = min(step, FLOOR.columns - step)
				if from_corner == 0:
					# The corner runs on into the foot, so that no free end shows under the hem.
					spot = Vector((position.x, position.y, 0.0)).normalized() * self._arc.pole(0.0)[0]
				# The edge dips toward a corner, where the cloth comes down to the foot.
				rise = min(max(from_corner - 1, 0) / FLOOR.dip, 1.0)
				points.append(Vector((spot.x, spot.y, FLOOR.corner + (FLOOR.edge - FLOOR.corner) * rise)))
				outward.append(flat)
		self._tray(points, outward)
		sill = self.geometry.sweeps.round(self.geometry.bends.through(points, closed=True), FLOOR.welt)
		self.geometry.add("floor-edge", sill, Finish.MATTE_BLACK)

	def _tray(self, points: list[Vector], outward: list[Vector]) -> None:
		"""The wall up to the line of the edge and the sheet inside it."""
		wall, sheet = Surface(), Surface()
		up = Vector((0.0, 0.0, 1.0))
		low = [wall.vertex(Vector((p.x, p.y, FLOOR.level)), normal) for p, normal in zip(points, outward)]
		high = [wall.vertex(p, normal) for p, normal in zip(points, outward)]
		wall.bridge(low, high)
		sheet.face([sheet.vertex(Vector((p.x, p.y, FLOOR.level)), up) for p in points])
		self.geometry.add("floor-wall", wall, Finish.MATTE_BLACK)
		self.geometry.add("floor-sheet", sheet, Finish.DARK_PRINT)
