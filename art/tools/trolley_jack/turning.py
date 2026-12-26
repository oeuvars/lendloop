"""Turned parts, which most of the jack is made of."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish


class Turning:
	"""Revolves profiles of (axial, radius) corners about the u axis of a frame."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def profile(self, name: str, axis: Frame, corners: list[Corner], *, finish: Finish) -> None:
		outline = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(axis, outline), finish)

	def cylinder(
		self, name: str, axis: Frame, *, span: tuple[float, float], radius: float, edge: float, finish: Finish
	) -> None:
		"""A solid cylinder with eased ends."""
		start, end = span
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		self.profile(name, axis, corners, finish=finish)
