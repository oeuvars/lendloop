"""Two flute twist drill."""

from __future__ import annotations

from math import cos, pi, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import CROSS_SECTION, TESSELLATION
from .surface import Surface
from .types import Frame


class Helix:
	"""Generates a twist drill whose tip points toward the low end of the frame u axis.

	The mesh columns twist with the flutes and the normals are computed from the
	surface itself, so the lands stay crisp and the flutes shade evenly.
	"""

	def bit(
		self,
		frame: Frame,
		*,
		tip: float,
		base: float,
		flute_end: float,
		radius: float,
		lead: float,
		point_angle_deg: float = 118.0,
	) -> Surface:
		"""Builds a bit from tip to base with a plain shank beyond flute_end."""
		slope = tan(radians(point_angle_deg / 2))
		point_length = radius / slope
		rows = [tip + point_length * step / 32 for step in range(1, 32)]
		position = tip + point_length
		while position < base - 1e-6:
			rows.append(position)
			position += TESSELLATION.bit_row_step
		rows.append(base)

		def twist(x: float) -> float:
			return -2 * pi * x / lead

		def reach(x: float, part: float) -> float:
			flute = min(1.0, max(0.0, (flute_end - x) / 0.7))
			return min(radius - flute * self._relief(part, radius), (x - tip) * slope)

		def place(x: float, part: float, half: int) -> Vector:
			theta = pi * (half + part) + twist(x)
			return frame.point(x, reach(x, part) * cos(theta), reach(x, part) * sin(theta))

		def normal(x: float, part: float, half: int, start: float, end: float) -> Vector:
			step = 0.002
			around = place(x, min(part + step, end), half) - place(x, max(part - step, start), half)
			along = place(min(x + step, base), part, half) - place(max(x - step, tip + 1e-4), part, half)
			result = around.cross(along).normalized()
			theta = pi * (half + part) + twist(x)
			outward = frame.direction(0.0, cos(theta), sin(theta))
			return result if result.dot(outward) >= 0 else -result

		surface = Surface()
		apex = surface.vertex(frame.point(tip, 0.0, 0.0), frame.direction(-1.0, 0.0, 0.0))
		rim: list[Vector] = []
		for half in (0, 1):
			# Each span of the cross section is its own strip, so its edges stay hard.
			for start, end, columns in CROSS_SECTION.spans:
				parts = [start + (end - start) * column / columns for column in range(columns + 1)]
				rings = [
					[surface.vertex(place(x, part, half), normal(x, part, half, start, end)) for part in parts]
					for x in rows
				]
				for column in range(columns):
					surface.face([apex, rings[0][column + 1], rings[0][column]])
				for first, second in zip(rings, rings[1:]):
					surface.bridge(first, second, closed=False)
				rim.extend(place(base, part, half) for part in parts[:-1])
		surface.face([surface.vertex(position, frame.direction(1.0, 0.0, 0.0)) for position in rim])
		return surface

	def _relief(self, part: float, radius: float) -> float:
		"""Depth removed from the full radius at one point of half a turn."""
		clearance = radius * 0.06
		if part < 0.56:
			return radius * 0.55 * sin(pi * part / 0.56)
		if part <= 0.66:
			return 0.0
		if part < 0.70:
			return clearance * (part - 0.66) / 0.04
		if part <= 0.94:
			return clearance
		return clearance * (1.0 - part) / 0.06
