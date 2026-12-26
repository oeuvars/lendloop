"""The two wheels and the stubs of the axle that carry them."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings, WheelSpec
from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import WHEELS


class Wheels:
	"""Places the shared wheel on both flanks of the floor head."""

	def __init__(self, geometry: Geometry, fittings: Fittings) -> None:
		self.geometry = geometry
		self._fittings = fittings

	def build(self) -> None:
		x, y, z = WHEELS.middle
		start, end = WHEELS.axle_span
		radius, edge = WHEELS.axle_radius, WHEELS.axle_edge
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		profile = self.geometry.paths.rounded(corners, closed=False)
		for side, sign in (("near", -1.0), ("far", 1.0)):
			self._fittings.wheel(
				WheelSpec(
					name=f"wheel-{side}",
					middle=(x, -y * sign, z),
					axle=(0.0, sign, 0.0),
					radius=WHEELS.radius,
					width=WHEELS.width,
					disc_radius=WHEELS.disc_radius,
					roundness=WHEELS.roundness,
					disc_finish=Finish.OFF_WHITE_PLASTIC,
					grooves=WHEELS.grooves,
				)
			)
			frame = Frame(
				Vector((x, 0.0, z)), Vector((0.0, sign, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0))
			)
			self.geometry.add(f"axle-{side}", self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
