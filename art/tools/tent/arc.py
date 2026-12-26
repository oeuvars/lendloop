"""The curve of a pole and of the cloth under it."""

from __future__ import annotations

from math import cos, hypot, radians, sin

from .constants import ARC, CLOTH, PLAN


class PoleArc:
	"""A curve in the upright plane through two opposite corners.

	A place on it is a share tau, 0 at the foot and 1 at the top. A point is (reach, height),
	where reach is the distance in plan from the middle of the tent.
	"""

	def __init__(self) -> None:
		#: Distance in plan from the middle to a corner of the cloth.
		self.corner = hypot(PLAN.half_length, PLAN.half_depth)
		lean = radians(ARC.lean_deg)
		foot = (self.corner + ARC.reach, ARC.foot)
		self._points = (
			foot,
			(foot[0] - ARC.rise * cos(lean), foot[1] + ARC.rise * sin(lean)),
			(ARC.crown, ARC.top),
			(0.0, ARC.top),
		)

	def pole(self, tau: float) -> tuple[float, float]:
		"""The middle of a pole."""
		rest = 1.0 - tau
		shares = (rest**3, 3 * rest**2 * tau, 3 * rest * tau**2, tau**3)
		return tuple(sum(share * point[axis] for share, point in zip(shares, self._points)) for axis in (0, 1))

	def cloth(self, tau: float) -> tuple[float, float]:
		"""The ridge of the cloth, which the clips hold at an even distance under the pole."""
		reach, height = self.pole(tau)
		run, climb = self._heading(self.pole, tau)
		return reach - CLOTH.stand * climb, height + CLOTH.stand * run

	def cloth_heading(self, tau: float) -> tuple[float, float]:
		"""Change of reach and height of the ridge with tau, as a unit vector."""
		return self._heading(self.cloth, tau)

	def tau_at(self, height: float) -> float:
		"""The share at which the ridge of the cloth is at a height. It only climbs, so halving finds it."""
		low, high = 0.0, 1.0
		for _ in range(ARC.halvings):
			middle = (low + high) / 2
			low, high = (middle, high) if self.cloth(middle)[1] < height else (low, middle)
		return (low + high) / 2

	def _heading(self, curve, tau: float) -> tuple[float, float]:
		before, after = curve(tau - ARC.probe), curve(tau + ARC.probe)
		run, climb = after[0] - before[0], after[1] - before[1]
		size = hypot(run, climb)
		return run / size, climb / size
