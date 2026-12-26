"""The stays from the frame to the front wall of the tray."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import RivetSpec
from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import FIXING, FRAME, SIDES, STAY
from .runs import FrameRuns
from .shape import TrayShape


class Stays:
	"""A slim tube on each side into a round pad, with a bolt through pad and wall."""

	def __init__(self, geometry: Geometry, fittings: Fittings, shape: TrayShape, runs: FrameRuns) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._shape = shape
		self._runs = runs

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._stay(side, sign)

	def _stay(self, side: str, sign: float) -> None:
		seat, outward = self._wall(sign, inner=False)
		line = self.geometry.bends.line(
			[(self._runs.at(STAY.frame_x, sign), 0.0), (seat + outward * STAY.pad_height / 2, 0.0)],
			spacing=FRAME.spacing,
		)
		self.geometry.add(f"stay-{side}", self.geometry.sweeps.round(line, STAY.radius), Finish.SATIN_STEEL)
		self._pad(f"stay-pad-{side}", seat, outward)
		self._fixing(f"fixing-stay-{side}", seat + outward * STAY.pad_height, outward)
		# The same bolt comes through on the inside of the wall.
		inside, outward = self._wall(sign, inner=True)
		self._fixing(f"fixing-wall-{side}", inside, -outward)

	def _wall(self, sign: float, *, inner: bool) -> tuple[Vector, Vector]:
		"""Where a stay meets one skin of the front wall, and the direction out of the tray there."""
		reach = self._shape.reach("front", STAY.level, inner=inner)
		slope = self._shape.slope("front", STAY.level, inner=inner)
		# The front wall leans out toward -X, so its outside also faces down.
		return Vector((-reach, sign * STAY.flank, STAY.level)), Vector((-1.0, 0.0, -slope)).normalized()

	def _pad(self, name: str, seat: Vector, outward: Vector) -> None:
		up = outward.orthogonal().normalized()
		profile = self.geometry.paths.rounded(
			[
				(-STAY.pad_sink, 0.0, 0),
				(-STAY.pad_sink, STAY.pad_radius, 0),
				(STAY.pad_height, STAY.pad_radius, STAY.pad_edge),
				(STAY.pad_height, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(
			name,
			self.geometry.lathes.build(Frame(seat, outward, up, outward.cross(up)), profile),
			Finish.SATIN_STEEL,
		)

	def _fixing(self, name: str, seat: Vector, outward: Vector) -> None:
		self._fittings.rivet(RivetSpec(name, tuple(seat), tuple(outward), FIXING.radius))
