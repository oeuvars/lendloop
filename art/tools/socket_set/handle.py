"""End cap, grip, collar and shank of the ratchet."""

from __future__ import annotations

from math import pi, sin

from geometry import Geometry
from geometry.types import Section
from materials.types import Finish

from .axis import RatchetAxis
from .constants import RATCHET


class Handle:
	"""Everything between the tip of the end cap and the neck of the head."""

	def __init__(self, geometry: Geometry, axis: RatchetAxis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._core()
		self._end_cap()
		self._grip()
		self._collar()
		self._shank()

	def _turned(self, name: str, corners: list, finish: Finish) -> None:
		profile = self.geometry.paths.rounded(corners, closed=False)
		self.geometry.add(name, self.geometry.lathes.build(self.axis.turning(), profile), finish)

	def _knurl(self, name: str, *, span: tuple[float, float], radius: float, teeth: int) -> None:
		self.geometry.add(
			name,
			self.geometry.lathes.knurl(
				self.axis.turning(), span=span, radius=radius, inner=0.6, teeth=teeth, depth=0.065
			),
			Finish.SATIN_CHROME,
		)

	def _core(self) -> None:
		# Backs the gaps between the parts.
		self._turned(
			"ratchet-core",
			[(0.2, 0.0, 0), (0.2, 0.65, 0.02), (9.55, 0.65, 0.02), (9.55, 0.0, 0)],
			Finish.SATIN_BLACK_METAL,
		)

	def _end_cap(self) -> None:
		self._turned(
			"end-dome",
			[(0.0, 0.0, 0), (0.0, 1.02, 0.34), (0.34, 1.02, 0.05), (0.34, 0.0, 0)],
			Finish.POLISHED_CHROME,
		)
		self._knurl("end-knurl", span=(0.38, 0.92), radius=1.07, teeth=76)
		self._turned(
			"end-ring",
			[(0.96, 0.0, 0), (0.96, 1.01, 0.03), (1.06, 1.01, 0.03), (1.06, 0.0, 0)],
			Finish.SATIN_BLACK_METAL,
		)

	def _grip(self) -> None:
		start, end = RATCHET.grip_span
		edge, swell = RATCHET.grip_radius
		profile = self.geometry.paths.rounded(
			[
				(start, 0.0, 0),
				(start, edge, 0.12),
				((start + end) / 2, swell, 40.0),
				(end, edge, 0.12),
				(end, 0.0, 0),
			],
			closed=False,
		)
		columns = 10

		def ease(value: float) -> float:
			value = min(1.0, max(0.0, value))
			return value * value * (3 - 2 * value)

		def ribbed(x: float, r: float, turn: int) -> float:
			if r < edge - 0.3:
				return r
			phase = (turn % columns) / columns
			# Round crests with a narrow valley between them, so each rib carries its own highlight.
			groove = 1.0 - sin(pi * phase) ** 0.5
			window = ease((x - start - 0.3) / 0.25) * ease((end - 0.3 - x) / 0.25)
			return r - RATCHET.rib_depth * groove * window

		self.geometry.add(
			"grip",
			self.geometry.lathes.shaped(
				self.axis.turning(),
				[(point.x, point.y) for point in profile],
				ribbed,
				segments=RATCHET.rib_count * columns,
				step=0.08,
			),
			Finish.BLACK_POLYMER,
		)

	def _collar(self) -> None:
		self._turned(
			"collar-shoulder",
			[(8.34, 0.0, 0), (8.34, 1.07, 0.05), (8.52, 1.07, 0.03), (8.52, 0.0, 0)],
			Finish.POLISHED_CHROME,
		)
		self._knurl("collar-knurl", span=(8.56, 9.24), radius=1.09, teeth=80)
		self._turned(
			"collar-lip",
			[(9.28, 0.0, 0), (9.28, 1.0, 0.03), (9.46, 1.0, 0.1), (9.46, 0.0, 0)],
			Finish.POLISHED_CHROME,
		)

	def _shank(self) -> None:
		"""One loft from the collar into the head, so no seam crosses the reflections."""
		length = self.axis.length
		keys = [
			Section(s if s > 0 else length + s, thick, wide, min(thick, wide) * 0.98)
			for s, wide, thick in RATCHET.shank
		]
		self.geometry.add(
			"shank",
			self.geometry.lofts.build(self.axis.sweeping(), self._evenly(keys), bevel=0.04),
			Finish.POLISHED_CHROME,
		)

	def _evenly(self, keys: list[Section]) -> list[Section]:
		"""Resamples the keys at equal steps along straight lines, then rounds off the corners.

		The loft interpolates assuming equal spacing, so uneven keys would ripple.
		"""
		spacing = 0.2
		start, end = keys[0].s, keys[-1].s
		count = round((end - start) / spacing)

		def at(position: float, name: str) -> float:
			for low, high in zip(keys, keys[1:]):
				if position <= high.s:
					share = (position - low.s) / (high.s - low.s)
					return getattr(low, name) + (getattr(high, name) - getattr(low, name)) * share
			return getattr(keys[-1], name)

		sampled = [
			[at(start + (end - start) * step / count, name) for name in ("half_u", "half_v", "radius")]
			for step in range(count + 1)
		]
		for _ in range(2):
			sampled = [
				row
				if index in (0, count)
				else [(sampled[index - 1][i] + 2 * row[i] + sampled[index + 1][i]) / 4 for i in range(3)]
				for index, row in enumerate(sampled)
			]
		return [Section(start + (end - start) * step / count, *row) for step, row in enumerate(sampled)]
