"""Curve across the blade, shared by the blade, the hook and the mouth."""

from __future__ import annotations

from math import sqrt

from geometry.types import Corner

from .constants import BLADE


class BladeSection:
	"""The concave face is up, so both edges stand higher than the middle."""

	def sag(self, y: float) -> float:
		"""Rise above the middle at a distance y across the blade."""
		return BLADE.curve_radius - sqrt(BLADE.curve_radius**2 - y * y)

	def top(self, y: float) -> float:
		"""Height of the printed face."""
		return BLADE.underside + BLADE.thickness + self.sag(y)

	def slope(self, y: float) -> float:
		"""Derivative of the height across the blade."""
		return y / sqrt(BLADE.curve_radius**2 - y * y)

	def band(self, *, half_width: float, low: float, high: float, corner: float) -> list[Corner]:
		"""A curved strip in (y, z). low and high are offsets from the underside of the blade."""
		steps = BLADE.section_steps
		across = [-half_width + 2 * half_width * step / steps for step in range(steps + 1)]

		def edge(positions: list[float], offset: float) -> list[Corner]:
			return [
				(y, BLADE.underside + offset + self.sag(y), corner if index in (0, steps) else None)
				for index, y in enumerate(positions)
			]

		return edge(across, low) + edge(across[::-1], high)

	def arc(self, *, half_width: float, offset: float, corner: float) -> list[Corner]:
		"""The curve alone, from +y to -y, to close a shape that hangs below it."""
		steps = BLADE.section_steps
		return [
			(
				half_width - 2 * half_width * step / steps,
				BLADE.underside + offset + self.sag(half_width - 2 * half_width * step / steps),
				corner if step in (0, steps) else None,
			)
			for step in range(steps + 1)
		]
