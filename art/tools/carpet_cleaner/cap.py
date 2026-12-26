"""The orange cap on the clean water tank, on its black collar."""

from __future__ import annotations

from math import cos, pi

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import CAP
from .lean import Lean


class Cap:
	"""Turns the collar and the ribbed cap about the line out of the tank's sloping top."""

	def __init__(self, geometry: Geometry, lean: Lean) -> None:
		self.geometry = geometry
		self._lean = lean

	def build(self) -> None:
		a, h = CAP.seat
		axis = self._lean.direction(CAP.axis[0], 0.0, CAP.axis[1])
		side = self._lean.direction(0.0, 1.0, 0.0)
		frame = Frame(self._lean.point(a, 0.0, h), axis, side, axis.cross(side))
		self._collar(frame)
		self._ribbed(frame)

	def _collar(self, frame: Frame) -> None:
		start, end = CAP.collar_span
		radius, edge = CAP.collar_radius, CAP.collar_edge
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		surface = self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add("cap-collar", surface, Finish.MATTE_BLACK)

	def _ribbed(self, frame: Frame) -> None:
		start, end = CAP.span
		radius = CAP.radius
		foot, top = CAP.foot_edge, CAP.edge
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, foot), (end, radius, top), (end, 0.0, 0)]
		outline = [(point.x, point.y) for point in self.geometry.paths.rounded(corners, closed=False)]
		floor = radius - CAP.rib_depth

		def ribbed(_axial: float, reach: float, turn: int) -> float:
			# A rounded hollow between two ribs, which fades out on the top toward the middle.
			hollow = (0.5 - 0.5 * cos(2 * pi * turn / CAP.rib_segments)) ** 2
			held = min(max((reach - floor + CAP.rib_depth) / CAP.rib_depth, 0.0), 1.0)
			return reach - CAP.rib_depth * hollow * held

		surface = self.geometry.lathes.shaped(frame, outline, ribbed, segments=CAP.ribs * CAP.rib_segments)
		part = self.geometry.add("cap", surface, Finish.DEEP_ORANGE_PLASTIC)
		# It would throw a pink cast on the upright behind it and in its shine.
		part.visible_diffuse = part.visible_glossy = False
