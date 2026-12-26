"""The two poles that cross over the top and the hub where they meet."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Station
from materials.types import Finish

from .arc import PoleArc
from .constants import PLAN, POLES


class Poles:
	"""Each pole runs from a corner over the top to the opposite corner."""

	def __init__(self, geometry: Geometry, arc: PoleArc) -> None:
		self.geometry = geometry
		self._arc = arc

	def build(self) -> None:
		for name, sign in (("rising", 1.0), ("falling", -1.0)):
			corner = Vector((PLAN.half_length, sign * PLAN.half_depth, 0.0)).normalized()
			self.geometry.add(
				f"pole-{name}",
				self.geometry.sweeps.round(self._line(corner), POLES.radius),
				Finish.SATIN_ALUMINIUM,
			)
		self._hub()

	def _line(self, corner: Vector) -> list[Station]:
		half = POLES.stations // 2
		taus = [step / half for step in range(half + 1)]
		shape = [self._arc.pole(tau) for tau in taus]
		# Up from the far corner, then down to the near one.
		points = [-corner * reach + Vector((0.0, 0.0, height)) for reach, height in shape]
		points += [corner * reach + Vector((0.0, 0.0, height)) for reach, height in reversed(shape[:-1])]
		return self.geometry.bends.through(points)

	def _hub(self) -> None:
		up = Vector((0.0, 0.0, 1.0))
		side = Vector((1.0, 0.0, 0.0))
		top = self._arc.pole(1.0)[1]
		profile = self.geometry.paths.rounded(
			[
				(-POLES.hub_root, 0.0, 0),
				(-POLES.hub_root, POLES.hub_radius, POLES.hub_edge),
				(POLES.hub_rise, POLES.hub_radius, POLES.hub_edge),
				(POLES.hub_rise, 0.0, 0),
			],
			closed=False,
		)
		frame = Frame(Vector((0.0, 0.0, top)), up, side, up.cross(side))
		self.geometry.add("pole-hub", self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
