"""The upright extension bar."""

from __future__ import annotations

from math import hypot

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import EXTENSION, HEAD, RAIL, SOCKETS, STEEL_BANDS


class Extension:
	"""A sleeve in its seat, a slim shaft and a coupler under the ratchet head."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		collar, shaft = EXTENSION.collar_radius, EXTENSION.shaft_radius
		top = EXTENSION.height
		foot = EXTENSION.foot_length
		coupler = top - EXTENSION.coupler_length
		width, depth = SOCKETS.groove
		groove = RAIL.seat_depth + SOCKETS.groove_height
		low, high = groove - width / 2, groove + width / 2
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, collar - SOCKETS.chamfer, 0),
				(SOCKETS.chamfer, collar, SOCKETS.foot_edge),
				(low, collar, SOCKETS.groove_edge),
				(low, collar - depth, 0),
				(high, collar - depth, 0),
				(high, collar, SOCKETS.groove_edge),
				(foot, collar, EXTENSION.edge),
				(foot + collar - shaft, shaft, EXTENSION.root),
				(coupler - collar + shaft, shaft, EXTENSION.root),
				(coupler, collar, EXTENSION.edge),
				(top, collar, EXTENSION.edge),
				(top, shaft, 0),
				# A short spigot closes the gap to the head.
				(top + 2 * HEAD.gap, shaft, 0),
			],
			closed=False,
		)
		axis = Frame(Vector((HEAD.x, HEAD.y, RAIL.seat_floor)), Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0)))
		bar = self.geometry.add(
			"extension-bar",
			self.geometry.lathes.build(axis, profile),
			Finish.SATIN_STEEL,
			falloff=STEEL_BANDS.across(HEAD.x, collar),
		)
		# The slimmer shaft carries the whole of both bands across its own diameter.
		bar.data.materials.append(
			self.geometry.materials.finish(Finish.SATIN_STEEL, STEEL_BANDS.across(HEAD.x, shaft))
		)
		for polygon in bar.data.polygons:
			x, y, _ = polygon.center
			if hypot(x - HEAD.x, y - HEAD.y) < shaft + SOCKETS.slack:
				polygon.material_index = 1
