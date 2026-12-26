"""The dark print on the front wall: the power and the gas scale round the knob."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.types import Frame, Loop, Plane
from materials.types import Finish

from .constants import FRONT, RATING, SCALE
from .front import Front


class Prints:
	"""Lays the print on frames of the front wall."""

	def __init__(self, geometry: Geometry, front: Front) -> None:
		self.geometry = geometry
		self._front = front

	def build(self) -> None:
		self._text("rating", RATING.text, self._front.frame(FRONT.rating_x, FRONT.center_z), RATING.cap_height)
		self._text("scale-zero", SCALE.zero, self._front.frame(*self._on_scale(SCALE.zero_deg)), SCALE.zero_height)
		self._flame("scale-small", SCALE.small_deg, SCALE.small_height)
		self._flame("scale-large", SCALE.large_deg, SCALE.large_height)
		self._wedge()

	def _on_scale(self, angle_deg: float, out: float = 0.0) -> tuple[float, float]:
		"""(x, z) of a point of the scale, or of one that far outside it."""
		angle = radians(angle_deg)
		radius = SCALE.radius + out
		return (FRONT.knob_x + radius * cos(angle), FRONT.center_z + radius * sin(angle))

	def _text(self, name: str, text: str, frame: Frame, cap_height: float) -> None:
		surface = self.geometry.lettering.flat(text, frame=frame, cap_height=cap_height)
		self.geometry.add(name, surface, Finish.DARK_PRINT)

	def _sheet(self, name: str, loop: Loop, frame: Frame, *, holes: list[Loop] | None = None) -> None:
		flat = self.geometry.sheets.triangulated(loop, holes or [])
		surface = self.geometry.sheets.placed(flat, Plane(frame), height=TESSELLATION.print_lift)
		self.geometry.add(name, surface, Finish.DARK_PRINT)

	def _flame(self, name: str, angle_deg: float, height: float) -> None:
		loop, heart = (
			[(point.x * height, (point.y - 0.5) * height) for point in self.geometry.paths.rounded(list(corners))]
			for corners in (SCALE.flame, SCALE.heart)
		)
		self._sheet(name, loop, self._front.frame(*self._on_scale(angle_deg)), holes=[heart])

	def _wedge(self) -> None:
		first, last = SCALE.wedge_deg
		thin, wide = SCALE.wedge_width
		outer, inner = [], []
		for step in range(SCALE.wedge_points + 1):
			share = step / SCALE.wedge_points
			angle = radians(first + (last - first) * share)
			half = (thin + (wide - thin) * share) / 2
			for side, radius in ((outer, SCALE.radius + half), (inner, SCALE.radius - half)):
				side.append((radius * cos(angle), radius * sin(angle)))
		self._sheet("scale-wedge", outer + inner[::-1], self._front.frame(FRONT.knob_x, FRONT.center_z))
