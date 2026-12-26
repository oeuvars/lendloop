"""The off-white sleeve over the strap, with the length of the lead in dark print."""

from __future__ import annotations

from bisect import bisect_right
from itertools import accumulate
from math import cos, hypot, radians, sin, sqrt

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from materials.types import Finish

from .constants import COIL_LAY, STRAP, TAG
from .types import Crest


class Tag:
	"""Bends a plate along the outside of the strap, and the print with it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, crest: list[Crest]) -> None:
		lengths = list(
			accumulate(
				(hypot(b.reach - a.reach, b.height - a.height) for a, b in zip(crest, crest[1:])), initial=0.0
			)
		)
		ends = (min(p.reach for p in crest), max(p.reach for p in crest))
		top = max(crest, key=lambda p: (p.height, -abs(p.reach - sum(ends) / 2))).height
		level = [length for p, length in zip(crest, lengths) if p.height > top - STRAP.thickness]
		middle = (min(level) + max(level)) / 2
		angle = radians(STRAP.angle_deg)
		outward = Vector((cos(angle), sin(angle), 0.0))
		up = Vector((0.0, 0.0, 1.0))
		along = up.cross(outward)
		origin = Vector(COIL_LAY.middle)

		def place(length: float, across: float, lift: float) -> tuple[Vector, Vector]:
			"""A point over the strap at a length along its section, and the direction out of it there."""
			index = max(0, min(bisect_right(lengths, length) - 1, len(crest) - 2))
			first, second = crest[index], crest[index + 1]
			span = lengths[index + 1] - lengths[index]
			share = 0.0 if span == 0 else (length - lengths[index]) / span
			at, normal_at = (
				(a + (c - a) * share, b + (d - b) * share)
				for (a, b), (c, d) in (
					((first.reach, first.height), (second.reach, second.height)),
					((first.out_reach, first.out_height), (second.out_reach, second.out_height)),
				)
			)
			normal = (outward * normal_at[0] + up * normal_at[1]).normalized()
			return origin + outward * at[0] + up * at[1] + normal * lift + along * across, normal

		self._sleeve(place, middle)
		# The words read toward the camera's right, which is out of the coil or into it, and stand up
		# away from the camera.
		way = 1.0 if outward.dot(Vector(TAG.reading)) > 0 else -1.0
		self._words(place, middle, way)

	def _sleeve(self, place, middle: float) -> None:
		surface = Surface(crease_deg=STRAP.crease_deg)
		rings = []
		for step in range(TAG.steps + 1):
			run = TAG.length * step / TAG.steps
			from_end = min(run, TAG.length - run)
			drawn_in = TAG.corner - sqrt(max(TAG.corner**2 - max(TAG.corner - from_end, 0.0) ** 2, 0.0))
			section = self.geometry.paths.box(
				(0.0, TAG.thickness / 2), (TAG.width - 2 * drawn_in, TAG.thickness), TAG.edge
			)
			rings.append(
				[surface.vertex(place(middle - TAG.length / 2 + run, p.x, p.y)[0]) for p in section]
			)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		surface.face(rings[0])
		surface.face(rings[-1])
		self.geometry.add("strap-tag", surface, Finish.OFF_WHITE_PLASTIC)

	def _words(self, place, middle: float, way: float) -> None:
		letters = self.geometry.lettering.filled(TAG.words, cap_height=TAG.cap_height, align="center")
		points, faces = self.geometry.sheets.sliced(letters, step=TAG.print_step)
		surface = Surface()
		for u, v in points:
			# Length runs from the outer side of the coil to the inner one.
			position, normal = place(middle - way * u, way * v, TAG.thickness + TESSELLATION.print_lift)
			surface.vertex(position, normal)
		for face in faces:
			surface.face(list(face))
		self.geometry.add("strap-print", surface, Finish.DARK_PRINT)
