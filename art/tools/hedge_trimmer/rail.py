"""The crowned aluminium rail over the bars, its five screws and the blunt guard at the tip."""

from __future__ import annotations

from math import asin, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import ScrewSpec
from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import RAIL, TIP


class Rail:
	"""Extrudes the section of the rail along the blade and seats what sits on it and at its end."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self) -> None:
		self._rail()
		self._screws()
		self._tip()

	def _section(self) -> list[Corner]:
		"""The section as (y, height): a flat underside, low sides and a crown of one circle."""
		half, side, height = RAIL.half_width, RAIL.side, RAIL.height
		rise = height - side
		radius = (half**2 + rise**2) / (2 * rise)
		reach = asin(half / radius)
		crown: list[Corner] = []
		for step in range(1, RAIL.crown_steps):
			angle = reach * (1 - 2 * step / RAIL.crown_steps)
			crown.append((radius * sin(angle), height - radius + radius * cos(angle), None))
		return [(-half, 0.0, RAIL.foot), (half, 0.0, RAIL.foot), (half, side, None), *crown, (-half, side, None)]

	def _rail(self) -> None:
		origin = Vector((0.0, 0.0, RAIL.underside))
		frame = Frame(origin, Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)))
		surface = self.geometry.slabs.build(
			frame, self.geometry.paths.rounded(self._section()), span=RAIL.span, bevel=RAIL.edge
		)
		self.geometry.add("rail", surface, Finish.SATIN_ALUMINIUM)

	def _screws(self) -> None:
		seat = RAIL.underside + RAIL.height
		for index, x in enumerate(RAIL.screws):
			self._fittings.screw(
				ScrewSpec(
					name=f"rail-screw-{index}",
					seat=(x, 0.0, seat),
					outward=(RAIL.screw_lean, 0.0, cos(RAIL.screw_lean * pi / 2)),
					radius=RAIL.screw_radius,
				)
			)

	def _tip(self) -> None:
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		surface = self.geometry.slabs.build(
			frame, self.geometry.paths.rounded(list(TIP.outline)), span=TIP.span, bevel=TIP.edge
		)
		self.geometry.add("tip-guard", surface, Finish.TURNED_BLACK)
