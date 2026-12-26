"""The two cast plates: soft outer edges, a groove inside the rim and, on the near one, two dark screws."""

from __future__ import annotations

from math import hypot

from fittings import Fittings
from fittings.types import ScrewSpec
from geometry import Geometry
from geometry.types import Corner, Pocket
from materials.types import Finish

from .constants import CHEEKS, SCREWS
from .profiles import Profiles


class Cheeks:
	def __init__(self, geometry: Geometry, profiles: Profiles, fittings: Fittings) -> None:
		self.geometry = geometry
		self._profiles = profiles
		self._fittings = fittings

	def build(self) -> None:
		face = CHEEKS.inner + CHEEKS.thickness
		for name, side in (("cheek-near", -1.0), ("cheek-far", 1.0)):
			plate = self._profiles.extruded(
				CHEEKS.outline,
				span=(CHEEKS.inner, face),
				bevel=(CHEEKS.inner_edge, CHEEKS.outer_edge),
				side=side,
				end_pockets=[self._field(side)],
			)
			self.geometry.add(name, plate, Finish.OFF_WHITE_PLASTIC)
			# The middle stands up again to the height of the rim, which leaves a groove between them.
			middle = self._profiles.extruded(
				tuple(self._inset(list(CHEEKS.outline), CHEEKS.rim + CHEEKS.groove)),
				span=(face - CHEEKS.step - CHEEKS.step_lip, face),
				bevel=(0.0, CHEEKS.step_lip),
				side=side,
			)
			self.geometry.add(f"{name}-field", middle, Finish.OFF_WHITE_PLASTIC)
		self._screws()

	def _field(self, side: float) -> Pocket:
		"""The floor inside the rim of the outer face."""
		corners = [(side * y, z, radius) for y, z, radius in CHEEKS.outline]
		return Pocket(
			self.geometry.paths.rounded(self._inset(corners, CHEEKS.rim)), depth=CHEEKS.step, lip=CHEEKS.step_lip
		)

	def _inset(self, corners: list[Corner], by: float) -> list[Corner]:
		"""A convex outline moved inward, every side by the same distance."""
		count = len(corners)
		area = sum(
			x * corners[(index + 1) % count][1] - corners[(index + 1) % count][0] * y
			for index, (x, y, _) in enumerate(corners)
		)
		turn = 1.0 if area > 0 else -1.0
		moved = []
		for index, (x, y, radius) in enumerate(corners):
			before, after = corners[index - 1], corners[(index + 1) % count]
			incoming = self._inward(x - before[0], y - before[1], turn)
			outgoing = self._inward(after[0] - x, after[1] - y, turn)
			share = by / (1.0 + incoming[0] * outgoing[0] + incoming[1] * outgoing[1])
			moved.append(
				(
					x + (incoming[0] + outgoing[0]) * share,
					y + (incoming[1] + outgoing[1]) * share,
					max(radius - by, CHEEKS.field_corner),
				)
			)
		return moved

	def _inward(self, run_x: float, run_y: float, turn: float) -> tuple[float, float]:
		length = hypot(run_x, run_y)
		return (-run_y / length * turn, run_x / length * turn)

	def _screws(self) -> None:
		face = -(CHEEKS.inner + CHEEKS.thickness)
		for index, y in enumerate((-SCREWS.spread, SCREWS.spread)):
			self._fittings.screw(
				ScrewSpec(
					name=f"cheek-screw-{index}",
					seat=(face, y, SCREWS.height),
					outward=(-1.0, 0.0, 0.0),
					radius=SCREWS.radius,
					finish=Finish.TURNED_BLACK,
				)
			)
