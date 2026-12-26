"""The lid over the bay of the canister, with a notch for a fingertip at its front end."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import BODY, LID


class Lid:
	"""A flat plate that lies flush in its bed, a seam all round."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def bed(self) -> Pocket:
		"""Cut that the body needs for the lid."""
		return Pocket(self._outline(LID.seam), depth=LID.bed, lip=LID.bed_lip)

	def build(self) -> None:
		frame = Frame(
			Vector((0.0, 0.0, BODY.top)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		plate = self.geometry.slabs.build(frame, self._notched(), span=(-LID.thickness, 0.0), bevel=LID.edges)
		self.geometry.add("lid", plate, Finish.OFF_WHITE_PLASTIC)

	def _notched(self) -> list[PathPoint]:
		"""The lid with the bite out of its front edge."""
		left, right = LID.span
		width, depth = LID.notch
		mouth, end = LID.notch_corners
		middle, front = (left + right) / 2, -LID.half_depth
		return self.geometry.paths.rounded(
			[
				(left, front, LID.corner),
				(middle - width / 2, front, mouth),
				(middle - width / 2, front + depth, end),
				(middle + width / 2, front + depth, end),
				(middle + width / 2, front, mouth),
				(right, front, LID.corner),
				(right, LID.half_depth, LID.corner),
				(left, LID.half_depth, LID.corner),
			]
		)

	def _outline(self, grown: float) -> list[PathPoint]:
		left, right = LID.span
		return self.geometry.paths.box(
			((left + right) / 2, 0.0),
			(right - left + 2 * grown, 2 * (LID.half_depth + grown)),
			LID.corner + grown,
		)
