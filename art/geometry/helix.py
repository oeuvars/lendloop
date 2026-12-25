"""Twist drills and coiled wire."""

from __future__ import annotations

from math import cos, pi, radians, sin, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from .constants import BIT_SHAPE, CROSS_SECTION, TESSELLATION, TOLERANCE
from .surface import Surface
from .types import Frame


class Helix:
	"""Generates shapes that wind about an axis."""

	def coil(self, start: Vector, end: Vector, *, radius: float, turns: int, wire: float) -> Surface:
		"""A round wire wound from one point to another, on the straight line between them."""
		axis = end - start
		along = axis.normalized()
		first = along.orthogonal().normalized()
		second = along.cross(first)
		surface = Surface()
		steps = turns * TESSELLATION.coil_segments
		rings = []
		for step in range(steps + 1):
			share = step / steps
			theta = 2 * pi * turns * share
			outward = first * cos(theta) + second * sin(theta)
			middle = start + axis * share + outward * radius
			tangent = (axis + (second * cos(theta) - first * sin(theta)) * (2 * pi * turns * radius)).normalized()
			side = tangent.cross(outward).normalized()
			out = side.cross(tangent).normalized()
			ring = []
			for corner in range(TESSELLATION.wire_segments):
				angle = 2 * pi * corner / TESSELLATION.wire_segments
				normal = out * cos(angle) + side * sin(angle)
				ring.append(surface.vertex(middle + normal * wire, normal))
			rings.append(ring)
		for lower, upper in zip(rings, rings[1:]):
			surface.bridge(lower, upper)
		return surface

	def bit(
		self,
		frame: Frame,
		*,
		tip: float,
		base: float,
		flute_end: float,
		radius: float,
		lead: float,
	) -> Surface:
		"""A two flute twist drill whose tip points toward the low end of the frame u axis.

		It runs from tip to base with a plain shank beyond flute_end. The mesh columns
		twist with the flutes and the normals are computed from the surface itself,
		so the lands stay crisp and the flutes shade evenly.
		"""
		slope = tan(radians(BIT_SHAPE.point_angle_deg / 2))
		point_length = radius / slope
		rows = [tip + point_length * step / BIT_SHAPE.point_rows for step in range(1, BIT_SHAPE.point_rows)]
		position = tip + point_length
		while position < base - TOLERANCE.point:
			rows.append(position)
			position += TESSELLATION.bit_row_step
		rows.append(base)

		def twist(x: float) -> float:
			return -2 * pi * x / lead

		def reach(x: float, part: float) -> float:
			flute = min(1.0, max(0.0, (flute_end - x) / BIT_SHAPE.runout))
			return min(radius - flute * self._relief(part, radius), (x - tip) * slope)

		def place(x: float, part: float, half: int) -> Vector:
			theta = pi * (half + part) + twist(x)
			return frame.point(x, reach(x, part) * cos(theta), reach(x, part) * sin(theta))

		def normal(x: float, part: float, half: int, start: float, end: float) -> Vector:
			step = BIT_SHAPE.probe
			around = place(x, min(part + step, end), half) - place(x, max(part - step, start), half)
			along = place(min(x + step, base), part, half) - place(max(x - step, tip + BIT_SHAPE.tip_margin), part, half)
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
		# Where the flute, the land, the step and the clearance of the cross section end.
		flute, land, step, clearance = (end for _, end, _ in CROSS_SECTION.spans[:-1])
		depth = radius * BIT_SHAPE.clearance
		if part < flute:
			return radius * BIT_SHAPE.flute_depth * sin(pi * part / flute)
		if part <= land:
			return 0.0
		if part < step:
			return depth * (part - land) / (step - land)
		if part <= clearance:
			return depth
		return depth * (1.0 - part) / (1.0 - clearance)
