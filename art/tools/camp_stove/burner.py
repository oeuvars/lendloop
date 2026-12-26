"""The burner head: a neck, a flange, a band of ports, a ring and a stepped cap."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import BODY, BURNER, PAN


class Burner:
	"""Turned steel on a black neck. The ports are cut into their band and floored by a black core."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		low, high = BURNER.neck
		self._turned(
			"burner-neck",
			[(low, BURNER.neck_radius, 0), (high, BURNER.neck_radius, 0)],
			Finish.MATTE_BLACK,
		)
		self._flange()
		self._ports()
		self._ring()
		self._cap()

	@property
	def _frame(self) -> Frame:
		"""Its u is the axis of the burner, from the floor of the pan up."""
		return Frame(
			Vector((PAN.center_x, 0.0, BODY.top + PAN.floor_middle)),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 1.0, 0.0)),
		)

	def _turned(self, name: str, corners: list[Corner], finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self._frame, profile), finish)

	def _flange(self) -> None:
		low, high = BURNER.flange
		chamfer = BURNER.flange_chamfer
		self._turned(
			"burner-flange",
			[
				(low, BURNER.neck_radius - BURNER.edge, 0),
				(low, BURNER.radius - chamfer, BURNER.edge),
				(low + chamfer, BURNER.radius, BURNER.edge),
				(high - BURNER.edge, BURNER.radius, BURNER.edge),
				(high, BURNER.radius - 2 * BURNER.edge, BURNER.edge),
				(high, BURNER.port_inner, 0),
			],
			Finish.SATIN_STEEL,
		)

	def _ports(self) -> None:
		low, high = BURNER.port_band
		inner, outer = BURNER.port_inner, BURNER.port_radius
		first = (BURNER.port_segments - BURNER.port_share) // 2

		def radius_at(_axial: float, radius: float, turn: int) -> float:
			cut = first <= turn % BURNER.port_segments < first + BURNER.port_share
			return radius - BURNER.port_depth if cut and radius > inner else radius

		band = self.geometry.lathes.shaped(
			self._frame,
			[(low, inner), (low, outer), (high, outer), (high, inner)],
			radius_at,
			segments=BURNER.ports * BURNER.port_segments,
			closed=True,
		)
		self.geometry.add("burner-ports", band, Finish.SATIN_STEEL)
		core = outer - BURNER.port_depth + BURNER.core_proud
		self._turned("burner-core", [(low, core, 0), (high, core, 0)], Finish.MATTE_BLACK)

	def _ring(self) -> None:
		low, high = BURNER.ring
		self._turned(
			"burner-ring",
			[
				(low, BURNER.port_inner, 0),
				(low, BURNER.radius, BURNER.edge),
				(high, BURNER.radius, BURNER.ring_roll),
				(high, BURNER.cap_radius - BURNER.cap_roll, 0),
			],
			Finish.SATIN_STEEL,
		)

	def _cap(self) -> None:
		foot = BURNER.ring[1] - BURNER.edge
		self._turned(
			"burner-cap",
			[
				(foot, BURNER.cap_radius, 0),
				(BURNER.cap_top, BURNER.cap_radius, BURNER.cap_roll),
				(BURNER.cap_top, 0.0, 0),
			],
			Finish.SATIN_STEEL,
		)
		self._turned(
			"burner-boss",
			[
				(BURNER.cap_top - BURNER.edge, BURNER.boss_radius, 0),
				(BURNER.boss_top, BURNER.boss_radius, BURNER.boss_roll),
				(BURNER.boss_top, 0.0, 0),
			],
			Finish.SATIN_STEEL,
		)
