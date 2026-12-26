"""The two rear wheels on their stub axles."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import WheelSpec
from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import WHEELS


class Wheels:
	"""Two shared wheels with off-white discs."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self) -> None:
		x, z = WHEELS.axle
		for name, side in (("wheel-near", -1.0), ("wheel-far", 1.0)):
			middle = (x, side * WHEELS.out, z)
			self._fittings.wheel(
				WheelSpec(
					name=name,
					middle=middle,
					axle=(0.0, side, 0.0),
					radius=WHEELS.radius,
					width=WHEELS.width,
					disc_radius=WHEELS.disc_radius,
					roundness=WHEELS.roundness,
					disc_finish=Finish.OFF_WHITE_PLASTIC,
					grooves=WHEELS.grooves,
				)
			)
			self._stub(f"{name}-stub", Vector(middle), side)

	def _stub(self, name: str, middle: Vector, side: float) -> None:
		"""From inside the body to the middle of the wheel."""
		out = Vector((0.0, side, 0.0))
		start = Vector((middle.x, 0.0, middle.z))
		frame = Frame(start, out, Vector((0.0, 0.0, 1.0)), out.cross(Vector((0.0, 0.0, 1.0))))
		profile = self.geometry.paths.rounded(
			[(0.0, 0.0, 0), (0.0, WHEELS.stub, 0), (WHEELS.out, WHEELS.stub, 0), (WHEELS.out, 0.0, 0)], closed=False
		)
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.TURNED_BLACK)
