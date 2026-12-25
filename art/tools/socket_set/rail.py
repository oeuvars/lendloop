"""The rail, its seats and the printed sizes."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import EXTENSION, HEAD, RAIL, SOCKETS


class Rail:
	"""A plain bar with a dark seat under every socket and under the extension bar."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._body()
		self._sizes()

	def _seats(self) -> list[Pocket]:
		places = [(station.x, station.y, station.radius) for station in SOCKETS.stations]
		places.append((HEAD.x, HEAD.y, EXTENSION.collar_radius))
		return [
			Pocket(
				self.geometry.paths.circle((x, y), radius + RAIL.seat_gap, segments=RAIL.seat_segments),
				depth=RAIL.seat_depth,
				lip=RAIL.seat_lip,
			)
			for x, y, radius in places
		]

	def _body(self) -> None:
		up = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		rail = self.geometry.add(
			"rail",
			self.geometry.slabs.build(
				up,
				self.geometry.paths.box((0.0, 0.0), (RAIL.length, RAIL.depth), RAIL.corner),
				span=(0.0, RAIL.height),
				bevel=(RAIL.bottom_edge, RAIL.top_edge),
				end_pockets=self._seats(),
			),
			Finish.OFF_WHITE_PLASTIC,
		)
		# Below the lip a seat is black, which draws the gap round what stands in it.
		rail.data.materials.append(self.geometry.materials.finish(Finish.MATTE_BLACK))
		floor = RAIL.height - RAIL.seat_lip
		for polygon in rail.data.polygons:
			# The four outer walls share these heights, so only what lies well inside them counts.
			inside = (
				abs(polygon.center.x) < RAIL.length / 2 - RAIL.corner
				and abs(polygon.center.y) < RAIL.depth / 2 - RAIL.top_edge
			)
			if inside and RAIL.bottom_edge < polygon.center.z < floor:
				polygon.material_index = 1

	def _sizes(self) -> None:
		for station in SOCKETS.stations:
			frame = Frame(
				Vector((station.x, -RAIL.depth / 2, RAIL.baseline + RAIL.label_height / 2)),
				Vector((1, 0, 0)),
				Vector((0, 0, 1)),
				Vector((0, -1, 0)),
			)
			self.geometry.add(
				f"size-{station.size}",
				self.geometry.lettering.flat(str(station.size), frame=frame, cap_height=RAIL.label_height),
				Finish.DARK_PRINT,
			)
