"""The round patio head on the floor: the off-white bell, the black skirt under it and the joint for the lance."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import HEAD, LANCE, PART_SEAM


class PatioHead:
	"""A turned bell of two calm steps over a skirt of bristles, a knuckle on top and a short steel neck."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._bell()
		self._core()
		self._joint()

	def _upright(self, height: float) -> Frame:
		"""A frame on the axis of the head whose u runs up."""
		x, y = HEAD.middle
		return Frame(Vector((x, y, height)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)))

	def _turned(self, name: str, frame: Frame, corners: list[Corner], finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), finish)

	def _bell(self) -> None:
		"""The off-white bell in two pieces with the lips of a part line between them and a dark floor under it."""
		underside, (rim, disc, raised) = HEAD.skirt, HEAD.heights
		outer, line, inner, boss = HEAD.radii
		upper, lower = HEAD.rim_edges
		gap, edge, depth = PART_SEAM.gap / 2, PART_SEAM.edge, PART_SEAM.depth
		self._turned(
			"head-bell-rim",
			self._upright(0.0),
			[
				(underside, line + gap, 0),
				(underside, outer, lower),
				(rim, outer, upper),
				(disc, line + gap, edge),
				(disc - depth, line + gap, 0),
			],
			Finish.OFF_WHITE_PLASTIC,
		)
		self._turned(
			"head-bell-crown",
			self._upright(0.0),
			[
				(disc - depth, line - gap, 0),
				(disc, line - gap, edge),
				(disc, inner, HEAD.crisp),
				(raised, inner, HEAD.crisp),
				(raised, boss, HEAD.crisp),
				(HEAD.boss_top, boss, HEAD.crisp * 2),
				(HEAD.boss_top, 0.0, 0),
			],
			Finish.OFF_WHITE_PLASTIC,
		)
		floor = [(disc - depth, line + edge, 0), (disc - depth, line - edge, 0)]
		self._turned("head-line", self._upright(0.0), floor, Finish.MATTE_BLACK)

	def _core(self) -> None:
		"""What closes the skirt inside the bristles."""
		foot, edge = HEAD.joint_edge, HEAD.joint_edge / 2
		radius, top = HEAD.core, HEAD.skirt
		corners: list[Corner] = [(foot, 0.0, 0), (foot, radius, edge), (top, radius, 0), (top, 0.0, 0)]
		self._turned("head-core", self._upright(0.0), corners, Finish.MATTE_BLACK)

	def _joint(self) -> None:
		"""Two cheeks on the bell, the pin through them, and the steel neck that leans up the line of the lance."""
		pivot = Vector(LANCE.foot)
		reach, half, thickness = HEAD.cheek
		low = HEAD.boss_top
		outline = self.geometry.paths.rounded(
			[
				(-reach, low - HEAD.joint_edge, HEAD.joint_edge),
				(reach, low - HEAD.joint_edge, HEAD.joint_edge),
				(HEAD.boss, pivot.z + HEAD.boss, HEAD.boss),
				(-HEAD.boss, pivot.z + HEAD.boss, HEAD.boss),
			]
		)
		for name, side in (("head-cheek-near", -1.0), ("head-cheek-far", 1.0)):
			origin = Vector((pivot.x, pivot.y + side * half, 0.0))
			frame = Frame(origin, Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, -1.0, 0.0)))
			cheek = self.geometry.slabs.build(
				frame, outline, span=(-thickness / 2, thickness / 2), bevel=HEAD.joint_edge / 2
			)
			self.geometry.add(name, cheek, Finish.TURNED_BLACK)
		self._pin(pivot, half + thickness / 2)
		way = (Vector(LANCE.head) - pivot).normalized()
		across = Vector((0.0, 1.0, 0.0))
		start, end, radius = HEAD.neck
		neck: list[Corner] = [
			(start, 0.0, 0),
			(start, radius, HEAD.joint_edge / 2),
			(end, radius, HEAD.joint_edge / 2),
			(end, 0.0, 0),
		]
		self._turned("head-neck", Frame(pivot, way, across, way.cross(across)), neck, Finish.DRAWN_STEEL)

	def _pin(self, pivot: Vector, half: float) -> None:
		"""A black barrel between the cheeks that shows a low steel head on each of their faces."""
		radius, proud = HEAD.pin
		across = Vector((0.0, 1.0, 0.0))
		frame = Frame(pivot, across, Vector((0.0, 0.0, 1.0)), across.cross(Vector((0.0, 0.0, 1.0))))
		reach, edge = half + proud, proud
		corners: list[Corner] = [(-reach, 0.0, 0), (-reach, radius, edge), (reach, radius, edge), (reach, 0.0, 0)]
		self._turned("head-pin", frame, corners, Finish.SATIN_STEEL)
