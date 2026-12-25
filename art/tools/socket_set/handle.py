"""Neck and handle of the ratchet."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import HANDLE, HEAD


class Handle:
	"""A short steel neck out of the head, a ferrule and a straight round handle.

	The handle is knurled next to the ferrule and ends in an aluminium cap.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		# Lathe x is the distance from the axis of the head toward the end of the handle.
		axis = Frame(Vector((HEAD.x, HEAD.y, HEAD.middle)), Vector((-1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))
		self._turned(
			"ratchet-neck",
			axis,
			[
				(HEAD.radius - HANDLE.neck_root, HANDLE.neck_radius, 0),
				(HANDLE.start + HANDLE.neck_overlap, HANDLE.neck_radius, 0),
			],
			Finish.SATIN_STEEL,
		)
		black_start = HANDLE.start + HANDLE.ferrule
		self._turned(
			"ratchet-ferrule",
			axis,
			[
				(HANDLE.start, 0.0, 0),
				(HANDLE.start, HANDLE.radius, HANDLE.seam_edge),
				(black_start, HANDLE.radius, HANDLE.seam_edge),
				(black_start, 0.0, 0),
			],
			Finish.SATIN_STEEL,
		)
		grip_start = black_start + HANDLE.knurl_length
		self.geometry.add(
			"ratchet-knurl",
			self.geometry.lathes.knurl(
				axis,
				span=(black_start, grip_start),
				radius=HANDLE.radius,
				inner=HANDLE.radius - 2 * HANDLE.knurl_depth,
				teeth=HANDLE.knurl_teeth,
				depth=HANDLE.knurl_depth,
			),
			Finish.TURNED_BLACK,
		)
		cap_start = HANDLE.end - HANDLE.cap_length
		self._turned(
			"ratchet-handle",
			axis,
			[
				(grip_start, 0.0, 0),
				(grip_start, HANDLE.radius, HANDLE.seam_edge),
				(cap_start, HANDLE.radius, HANDLE.seam_edge),
				(cap_start, 0.0, 0),
			],
			Finish.MATTE_BLACK,
		)
		self._turned(
			"ratchet-cap",
			axis,
			[
				(cap_start, 0.0, 0),
				(cap_start, HANDLE.radius, HANDLE.seam_edge),
				(HANDLE.end, HANDLE.radius, HANDLE.edge),
				(HANDLE.end, 0.0, 0),
			],
			Finish.SATIN_ALUMINIUM,
		)

	def _turned(self, name: str, axis: Frame, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), finish)
