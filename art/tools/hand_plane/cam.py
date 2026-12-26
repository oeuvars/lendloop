"""The orange cam lever, closed on the cap, with the two cheeks and the pin that hold it."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Field, Frame
from materials.types import Finish

from .constants import CAM
from .slope import Slope


class CamLever:
	"""The lever is one field of its side view and its plan. The cheeks belong to the cap, so they are steel."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		self._cheeks()
		self._lever()
		self._pin()

	def _lever(self) -> None:
		room = CAM.clearance
		along = [u for u, _, _ in CAM.side]
		height = [n for _, n, _ in CAM.side]
		bounds = (
			(min(along) - room, -CAM.width / 2 - room, min(height) - room),
			(max(along) + room, CAM.width / 2 + room, max(height) + room),
		)
		surface = self.geometry.solids.mesh(self.field(), bounds, cell=CAM.cell)
		lever = self.geometry.add("cam-lever", self._slope.placed(surface, self._slope.face), Finish.ORANGE_PLASTIC)
		# Or it tints the steel of the cap pink.
		lever.visible_glossy = lever.visible_diffuse = False

	def field(self) -> Field:
		"""The signed distance of the lever over (u, v, n)."""
		fields = self.geometry.fields
		side = fields.outline(list(CAM.side))
		along = [u for u, _, _ in CAM.side]
		start, end, half = min(along), max(along), CAM.width / 2
		plan = fields.outline(
			[
				(start, -half, CAM.end_corner),
				(end, -half, CAM.end_corner),
				(end, half, CAM.end_corner),
				(start, half, CAM.end_corner),
			]
		)
		flat = min(n for _, n, _ in CAM.side)
		under, over = CAM.edges

		def distance(u: np.ndarray, v: np.ndarray, n: np.ndarray) -> np.ndarray:
			# The top falls toward the sides and the underside stays flat.
			fallen = CAM.crown * (v / half) ** 2 * fields.eased(n, start=flat, end=flat + CAM.crown_rise)
			radius = under + (over - under) * fields.eased(n, start=flat, end=flat + over)
			return fields.shared(side(u, n + fallen), plan(u, v), radius)

		return distance

	def _cheeks(self) -> None:
		middle = CAM.pin[0]
		wide, narrow = CAM.cheek_half_length
		foot, top = CAM.cheek_rise
		# In side coordinates, where the slab grows across the cap.
		outline = self.geometry.paths.rounded(
			[
				(middle - wide, foot, CAM.cheek_foot_corner),
				(middle + wide, foot, CAM.cheek_foot_corner),
				(middle + narrow, top, narrow),
				(middle - narrow, top, narrow),
			]
		)
		inner, outer = CAM.cheek_across
		for name, span in (("cam-cheek-near", (-outer, -inner)), ("cam-cheek-far", (inner, outer))):
			surface = self.geometry.slabs.build(self._slope.side, outline, span=span, bevel=CAM.cheek_edge)
			self.geometry.add(name, surface, Finish.SATIN_STEEL)

	def _pin(self) -> None:
		face = self._slope.face
		axis = Frame(face.point(CAM.pin[0], 0.0, CAM.pin[1]), face.v, face.u, face.w)
		radius, half, edge = CAM.pin_radius, CAM.pin_half_length, CAM.pin_edge
		profile = self.geometry.paths.rounded(
			[(-half, 0.0, 0.0), (-half, radius, edge), (half, radius, edge), (half, 0.0, 0.0)], closed=False
		)
		self.geometry.add("cam-pin", self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
