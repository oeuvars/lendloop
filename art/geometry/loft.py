"""Solids swept through varying rounded rectangle sections."""

from __future__ import annotations

from math import cos, pi, sin

from .constants import TESSELLATION
from .paths import Paths
from .surface import Surface
from .types import Frame, PathPoint, Section


class Lofts:
	"""Sweeps smoothly interpolated cross sections along the frame w axis."""

	def __init__(self, paths: Paths) -> None:
		self.paths = paths

	def build(self, frame: Frame, keys: list[Section], *, bevel: float) -> Surface:
		"""Builds the sweep and rounds both ends outward from the first and last key.

		bevel must be smaller than the corner radius of the end sections.
		"""
		sections = self._interpolated(keys)
		outlines = [self._outline(section) for section in sections]
		surface = Surface()
		rings: list[list[int]] = []
		rings.extend(self._end(surface, frame, keys[0], bevel, facing=-1.0))

		last = len(sections) - 1
		for index in range(1, last):
			section, outline = sections[index], outlines[index]
			length = sections[index + 1].s - sections[index - 1].s
			ring = []
			for position, point in enumerate(outline):
				before, after = outlines[index - 1][position], outlines[index + 1][position]
				slope = ((after.x - before.x) * point.nx + (after.y - before.y) * point.ny) / length
				ring.append(
					surface.vertex(
						frame.point(point.x, point.y, section.s),
						frame.direction(point.nx, point.ny, -slope),
					)
				)
			rings.append(ring)

		rings.extend(reversed(self._end(surface, frame, keys[-1], bevel, facing=1.0)))
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		surface.face(list(rings[0]))
		surface.face(list(rings[-1]))
		return surface

	def _end(self, surface: Surface, frame: Frame, key: Section, bevel: float, *, facing: float) -> list[list[int]]:
		"""Rings of one rounded end, ordered from the flat cap toward the body."""
		rings = []
		segments = TESSELLATION.bevel_segments
		for step in range(segments + 1):
			angle = pi / 2 * (1 - step / segments)
			inset = bevel * (1 - cos(angle))
			level = key.s + facing * bevel * sin(angle)
			outline = self._outline(
				Section(
					s=level,
					half_u=key.half_u - inset,
					half_v=key.half_v - inset,
					radius=key.radius - inset,
					shift=key.shift,
				)
			)
			rings.append(
				[
					surface.vertex(
						frame.point(point.x, point.y, level),
						frame.direction(point.nx * cos(angle), point.ny * cos(angle), facing * sin(angle)),
					)
					for point in outline
				]
			)
		return rings

	def _outline(self, section: Section) -> list[PathPoint]:
		return self.paths.box((section.shift, 0.0), (section.half_u * 2, section.half_v * 2), section.radius)

	def _interpolated(self, keys: list[Section]) -> list[Section]:
		"""Catmull-Rom interpolation between the key sections."""
		samples = TESSELLATION.loft_samples
		result: list[Section] = []
		for index in range(len(keys) - 1):
			before = keys[max(index - 1, 0)]
			start, end = keys[index], keys[index + 1]
			after = keys[min(index + 2, len(keys) - 1)]
			for step in range(samples):
				t = step / samples
				values = {
					name: self._catmull(
						getattr(before, name), getattr(start, name), getattr(end, name), getattr(after, name), t
					)
					for name in ("half_u", "half_v", "radius", "shift")
				}
				result.append(Section(s=start.s + (end.s - start.s) * t, **values))
		result.append(keys[-1])
		return result

	def _catmull(self, a: float, b: float, c: float, d: float, t: float) -> float:
		return 0.5 * (
			2 * b
			+ (c - a) * t
			+ (2 * a - 5 * b + 4 * c - d) * t * t
			+ (3 * b - 3 * c + d - a) * t * t * t
		)
