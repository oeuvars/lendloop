"""Ratchet head with its direction selector."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import HEAD, STEEL_BANDS


class Head:
	"""A plain round head with a black dial flush in its top and a lever across the dial."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._body()
		self._dial()
		self._lever()

	def _flat(self, height: float, turn: float = 0.0) -> Frame:
		"""A frame level with the top face, u turned from the handle direction and w up."""
		angle = pi + turn
		return Frame(
			Vector((HEAD.x, HEAD.y, height)),
			Vector((cos(angle), sin(angle), 0.0)),
			Vector((-sin(angle), cos(angle), 0.0)),
			Vector((0, 0, 1)),
		)

	def _body(self) -> None:
		paths = self.geometry.paths
		seat = Pocket(
			paths.circle((0.0, 0.0), HEAD.dial_radius + HEAD.dial_gap, segments=HEAD.dial_segments),
			depth=HEAD.dial_depth,
			lip=HEAD.seat_lip,
		)
		self.geometry.add(
			"ratchet-head",
			self.geometry.slabs.build(
				self._flat(HEAD.base),
				paths.circle((0.0, 0.0), HEAD.radius, segments=HEAD.segments),
				span=(0.0, HEAD.height),
				bevel=HEAD.edge,
				end_pockets=[seat],
			),
			Finish.SATIN_STEEL,
			falloff=STEEL_BANDS.across(HEAD.x, HEAD.radius),
		)

	def _dial(self) -> None:
		self.geometry.add(
			"selector-dial",
			self.geometry.slabs.build(
				self._flat(HEAD.base + HEAD.height),
				self.geometry.paths.circle((0.0, 0.0), HEAD.dial_radius, segments=HEAD.dial_segments),
				span=(-HEAD.dial_depth, 0.0),
				bevel=HEAD.dial_edges,
			),
			Finish.MATTE_BLACK,
		)

	def _lever(self) -> None:
		"""A bar with rounded ends."""
		self.geometry.add(
			"selector-lever",
			self.geometry.slabs.build(
				self._flat(HEAD.base + HEAD.height, radians(HEAD.lever_deg)),
				self.geometry.paths.box((0.0, 0.0), HEAD.lever, HEAD.lever[1] / 2),
				span=(-HEAD.lever_root, HEAD.lever_height),
				bevel=(HEAD.lever_back_edge, HEAD.lever_edge),
			),
			Finish.ORANGE_PLASTIC,
		)
