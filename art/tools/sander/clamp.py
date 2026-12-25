"""The clamps that hold the sheet at both ends of the pad."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import ABRASIVE, CLAMP, PAD
from .wire import Wire


class Clamp:
	"""A flat black bar across the sheet and one steel wire lever that presses its ends."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._wire = Wire()

	def build(self) -> None:
		for name, outward in (("front", -1.0), ("rear", 1.0)):
			self._bar(name, outward)
			self._lever(name, outward)
			for side in (-1.0, 1.0):
				self._boss(f"{name}-boss-{'far' if side > 0 else 'near'}", outward, side)

	@property
	def _bar_foot(self) -> float:
		"""Height of the underside of the bar, resting on the sheet."""
		return PAD.top + ABRASIVE.thickness

	def _bar(self, name: str, outward: float) -> None:
		width, length, height = CLAMP.bar
		up = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		outline = self.geometry.paths.box((outward * CLAMP.bar_x, 0.0), (width, length), CLAMP.bar_corner)
		span = (self._bar_foot, self._bar_foot + height)
		self.geometry.add(
			f"{name}-clamp-bar",
			self.geometry.slabs.build(up, outline, span=span, bevel=CLAMP.bar_edges),
			Finish.MATTE_BLACK,
		)

	def _lever(self, name: str, outward: float) -> None:
		side = PAD.width / 2 + CLAMP.side_gap
		inside = PAD.width / 2 - CLAMP.hinge_depth
		hinge = PAD.bottom + CLAMP.hinge_height
		over = self._bar_foot + CLAMP.bar[2] + CLAMP.wire
		behind, inward = CLAMP.landing
		landing = (CLAMP.bar_x - behind, side - inward)
		reach, half, lift = CLAMP.thumb
		corners = [
			(CLAMP.hinge_x, -inside, hinge),
			(CLAMP.hinge_x, -side, hinge),
			(landing[0], -landing[1], over),
			(CLAMP.bar_x + reach, -half, over + lift),
			(CLAMP.bar_x + reach, half, over + lift),
			(landing[0], landing[1], over),
			(CLAMP.hinge_x, side, hinge),
			(CLAMP.hinge_x, inside, hinge),
		]
		self.geometry.add(
			f"{name}-clamp-wire",
			self._wire.build([Vector((outward * x, y, z)) for x, y, z in corners]),
			Finish.SATIN_STEEL,
		)

	def _boss(self, name: str, outward: float, side: float) -> None:
		radius, height = CLAMP.boss
		face = side * PAD.width / 2
		axis = Frame(
			Vector((outward * CLAMP.hinge_x, face, PAD.bottom + CLAMP.hinge_height)),
			Vector((0, side, 0)),
			Vector((1, 0, 0)),
			Vector((0, 0, 1)),
		)
		profile = self.geometry.paths.rounded(
			[(-CLAMP.boss_root, radius, 0), (height, radius, CLAMP.boss_edge), (height, 0.0, 0)], closed=False
		)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
