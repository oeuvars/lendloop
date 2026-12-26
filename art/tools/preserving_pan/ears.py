"""The ears that carry the bail."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .axis import Axis
from .constants import EAR


class Ears:
	"""A black lug at each side that holds by gripping the rim: the roll is sunk into its back.

	The end of the bail turns in through its outer face and pivots there.
	"""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis

	def build(self) -> None:
		for side, angle in zip(("right", "left"), EAR.angles):
			self._lug(f"ear-lug-{side}", angle)

	def _lug(self, name: str, angle: float) -> None:
		axis = self._axis
		frame = Frame(axis.point(angle, 0.0, 0.0), axis.around(angle), axis.up, axis.radial(angle))
		lower, upper = EAR.lug_corners
		outline = self.geometry.paths.box((0.0, EAR.lug_height), EAR.lug_size, (lower, lower, upper, upper))
		surface = self.geometry.slabs.build(frame, outline, span=EAR.lug_span, bevel=EAR.lug_edge)
		self.geometry.add(name, surface, Finish.MATTE_BLACK)
