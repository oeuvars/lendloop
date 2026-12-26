"""The two wheels that roll the ladder up the slope."""

from __future__ import annotations

from dataclasses import replace
from math import sqrt

from fittings import Fittings
from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import MOUNT, SIDES, STILE, WHEEL
from .slope import Slope


class Wheels:
	"""Beside the head of each stile a steel bracket that stands out of the roof side, its axle and a wheel."""

	def __init__(self, geometry: Geometry, fittings: Fittings, slope: Slope) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._slope = slope

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._bracket(f"wheel-bracket-{side}", sign)
			self._axle(f"wheel-axle-{side}", sign)
			self._wheel(f"wheel-{side}", sign)

	@property
	def _middle(self) -> float:
		"""Distance of the middle of a wheel from the middle of the ladder."""
		return STILE.outer_face + MOUNT.thickness + MOUNT.clearance + WHEEL.width / 2

	def _bracket(self, name: str, sign: float) -> None:
		along, out = MOUNT.axle
		# The sides run from the foot to a half circle about the axle.
		lean = MOUNT.head / sqrt(2)
		outline = self.geometry.paths.rounded(
			[
				(along - MOUNT.foot, MOUNT.foot_level, MOUNT.head / 2),
				(along + MOUNT.foot, MOUNT.foot_level, MOUNT.head / 2),
				(along + MOUNT.head, out + lean, MOUNT.head),
				(along - MOUNT.head, out + lean, MOUNT.head),
			]
		)
		span = (STILE.outer_face - STILE.crown, STILE.outer_face + MOUNT.thickness)
		self.geometry.add(
			name,
			self.geometry.slabs.build(self._slope.side_view(facing=sign), outline, span=span, bevel=MOUNT.edge),
			Finish.SATIN_STEEL,
		)

	def _axle(self, name: str, sign: float) -> None:
		along, out = MOUNT.axle
		start, end = STILE.outer_face, self._middle
		axis = Frame(
			self._slope.point(along, 0.0, out), self._slope.across * sign, self._slope.along, self._slope.out
		)
		ends = [(start, MOUNT.axle_radius, 0), (end, MOUNT.axle_radius, 0)]
		profile = self.geometry.paths.rounded(ends, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _wheel(self, name: str, sign: float) -> None:
		along, out = MOUNT.axle
		middle = self._slope.point(along, sign * self._middle, out)
		axle = self._slope.across * sign
		self._fittings.wheel(replace(WHEEL, name=name, middle=tuple(middle), axle=tuple(axle)))
