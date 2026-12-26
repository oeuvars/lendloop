"""The pressure hose: out of the foot of the grip in a quarter turn into a round bundle on the peg."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import CoilSpec
from geometry import Geometry
from materials.types import Finish

from .constants import HOSE


class Hose:
	"""One spline from the grip to the back of the body, through the turns of the shared coil."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self, *, grip: tuple[Vector, Vector]) -> None:
		"""grip gives the middle of the foot of the handle and the way out of it."""
		foot, way = grip
		turns = [Vector(point) for point in self._fittings.coil(self._bundle)]
		arrival = (turns[1] - turns[0]).normalized()
		leave, arrive = HOSE.reaches
		# A cubic Bezier gives the turn from the way out of the grip into the way round the ring.
		handles = (foot, foot + way * leave, turns[0] - arrival * arrive, turns[0])
		turn = [
			handles[0] * (1 - t) ** 3
			+ handles[1] * (3 * t * (1 - t) ** 2)
			+ handles[2] * (3 * t**2 * (1 - t))
			+ handles[3] * t**3
			for t in HOSE.through
		]
		points = [foot, *turn, *turns, *map(Vector, HOSE.out)]
		headings = (way, (points[-1] - points[-2]).normalized())
		line = self.geometry.sweeps.line(points, headings=headings, spacing=HOSE.spacing)
		self.geometry.add("hose", self.geometry.sweeps.round(line, HOSE.radius), Finish.TURNED_BLACK)

	@property
	def _bundle(self) -> CoilSpec:
		enter, leave = HOSE.angles_deg
		return CoilSpec(
			middle=HOSE.bundle,
			heading=(1.0, 0.0, 0.0),
			radius=HOSE.bundle_radius,
			cable_radius=HOSE.radius,
			turns=HOSE.turns,
			across=HOSE.across,
			enter_deg=enter,
			leave_deg=leave,
			clockwise=True,
		)
