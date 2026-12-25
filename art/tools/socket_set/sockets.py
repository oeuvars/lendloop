"""The row of sockets."""

from __future__ import annotations

from math import cos, hypot, pi, radians

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import CAVITY_SHADE, RAIL, SOCKETS, STEEL_BANDS
from .types import Station


class Sockets:
	"""Turned steel bodies with a six point opening and one groove each."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for station in SOCKETS.stations:
			self._socket(station)

	def _socket(self, station: Station) -> None:
		radius, height = station.radius, station.height
		# The opening measures the socket size across its flats.
		apothem = station.size / 20
		corner = apothem / cos(pi / 6)
		rim = corner + SOCKETS.countersink
		width, depth = SOCKETS.groove
		groove = RAIL.seat_depth + SOCKETS.groove_height
		low, high = groove - width / 2, groove + width / 2
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, radius - SOCKETS.chamfer, 0),
				(SOCKETS.chamfer, radius, SOCKETS.foot_edge),
				(low, radius, SOCKETS.groove_edge),
				(low, radius - depth, 0),
				(high, radius - depth, 0),
				(high, radius, SOCKETS.groove_edge),
				(height - SOCKETS.chamfer, radius, SOCKETS.shoulder_edge),
				(height, radius - SOCKETS.chamfer, SOCKETS.mouth_edge),
				(height, rim, SOCKETS.countersink_edge),
				# The radius of these two points stands for the six point outline.
				(height - SOCKETS.countersink_depth, apothem, 0),
				(height - SOCKETS.cavity_depth, apothem, 0),
				(height - SOCKETS.cavity_depth, 0.0, 0),
			],
			closed=False,
		)

		def opening(_x: float, r: float, turn: int) -> float:
			"""A hexagon with its flats toward the front and the back."""
			if abs(r - apothem) > SOCKETS.outline_slack:
				return r
			degrees = 360 * turn / SOCKETS.segments
			return apothem / cos(radians(degrees % 60 - 30))

		axis = Frame(
			Vector((station.x, station.y, RAIL.seat_floor)), Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0))
		)
		surface = self.geometry.lathes.shaped(
			axis, [(point.x, point.y) for point in profile], opening, segments=SOCKETS.segments
		)
		surface.crease_deg = SOCKETS.crease_deg
		body = self.geometry.add(
			f"socket-{station.size}", surface, Finish.SATIN_STEEL, falloff=STEEL_BANDS.across(station.x, radius)
		)
		# The inside of the opening is shaded.
		body.data.materials.append(self.geometry.materials.finish(Finish.SATIN_STEEL, CAVITY_SHADE))
		mouth = RAIL.seat_floor + height - SOCKETS.countersink_depth
		for polygon in body.data.polygons:
			x, y, z = polygon.center
			within = hypot(x - station.x, y - station.y) < corner + SOCKETS.slack
			if within and RAIL.height < z < mouth - SOCKETS.slack:
				polygon.material_index = 1
