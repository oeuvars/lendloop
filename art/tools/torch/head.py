"""Off-white lamp head with its shoulder, and the aluminium bezel."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .axis import Axis
from .constants import HEAD, PART_LINE, TUBE


class Head:
	"""The two turned parts in front of the battery tube."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._bezel()
		self._shell()

	def _bezel(self) -> None:
		front, rear = HEAD.bezel_span
		lens = front + HEAD.lens_recess
		floor = HEAD.radius - PART_LINE.depth
		self._turned(
			"bezel",
			[
				(HEAD.bore_end, HEAD.bore_radius, 0),
				(lens, HEAD.bore_radius, HEAD.seat_edge),
				(lens, HEAD.ledge_radius, HEAD.ledge_edge),
				(front, HEAD.ledge_radius, HEAD.face_edge),
				(front, HEAD.radius, HEAD.bezel_edge),
				(rear, HEAD.radius, PART_LINE.edge),
				(rear, floor, 0),
			],
			Finish.SATIN_ALUMINIUM,
		)

	def _shell(self) -> None:
		floor = HEAD.radius - PART_LINE.depth
		meet = HEAD.shoulder + HEAD.radius - TUBE.radius
		self._turned(
			"head",
			[
				(HEAD.bezel_span[1], floor, 0),
				(HEAD.start, floor, 0),
				(HEAD.start, HEAD.radius, PART_LINE.edge),
				(HEAD.shoulder, HEAD.radius, HEAD.shoulder_edge),
				(meet, TUBE.radius, HEAD.shoulder_root),
				(TUBE.window_span[0], TUBE.radius, 0),
			],
			Finish.OFF_WHITE_PLASTIC,
		)

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self.axis.frame, profile), finish)
