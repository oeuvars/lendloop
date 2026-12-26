"""The black enamelled dish: one turned sheet from the outer foot of its rim to the middle of its floor."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BODY, PAN


class Pan:
	"""The rim is glossier than the floor, so that a line of light runs all the way round it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def hole(self) -> Pocket:
		"""Cut that the body needs under the dish."""
		return Pocket(
			self.geometry.paths.circle((PAN.center_x, 0.0), PAN.hole_radius, segments=PAN.segments),
			depth=PAN.hole_depth,
			lip=PAN.hole_lip,
		)

	def build(self) -> None:
		outer, inner = PAN.fillets
		# From the outer foot over the roll, down to the floor and in to the middle.
		profile = self.geometry.paths.rounded(
			[
				(PAN.foot, PAN.radius, 0),
				(PAN.proud, PAN.radius, outer),
				(PAN.proud, PAN.radius - PAN.roll, inner),
				(PAN.floor_edge, PAN.floor_radius, PAN.floor_fillet),
				(PAN.floor_middle, 0.0, 0),
			],
			closed=False,
		)
		split = next(index for index, point in enumerate(profile) if point.y <= PAN.floor_radius)
		frame = Frame(
			Vector((PAN.center_x, 0.0, BODY.top)),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 1.0, 0.0)),
		)
		for name, part, finish in (
			("pan-rim", profile[: split + 1], Finish.TURNED_BLACK),
			("pan-floor", profile[split:], Finish.ENAMEL_BLACK),
		):
			self.geometry.add(name, self.geometry.lathes.build(frame, part, segments=PAN.segments), finish)
