"""The mounted blade and the two spares in the plate, satin steel."""

from __future__ import annotations

from math import floor, hypot

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame
from materials.types import Finish

from .constants import (
	BLADE,
	BODY,
	FLANK,
	METAL_TEETH,
	MOUNTED,
	PLATE,
	WOOD_TEETH,
)
from .types import Teeth


class Blades:
	"""Cuts each blade from a flat outline with hard edges, teeth and all, and grinds the strip along the teeth."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		self._mounted()
		self._spares()

	def _mounted(self) -> None:
		"""s runs down the Z axis and the back looks toward +X, so the teeth lead toward the nose."""
		frame = Frame(
			Vector((0.0, 0.0, MOUNTED.tip_z + BLADE.length)),
			Vector((0.0, 0.0, -1.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		blade = self.geometry.add("blade-wood", self._blade(frame, WOOD_TEETH), Finish.SATIN_STEEL)
		# Its mirror image is a dark patch on the shoe.
		blade.visible_glossy = False

	def _spares(self) -> None:
		"""One in each recess of the plate, tip toward the rear and teeth up."""
		face = -BODY.half_width - PLATE.proud
		# The same gap at both ends.
		left = PLATE.recess_left + (PLATE.recess[0] - BLADE.length) / 2
		for name, teeth, rise in zip(PLATE.labels, (WOOD_TEETH, METAL_TEETH), PLATE.recess_rise):
			frame = Frame(
				Vector((left, face + PLATE.blade_sink + BLADE.thickness / 2, FLANK.center_z + rise)),
				Vector((1.0, 0.0, 0.0)),
				Vector((0.0, 0.0, -1.0)),
				Vector((0.0, -1.0, 0.0)),
			)
			self.geometry.add(f"blade-spare-{name}", self._blade(frame, teeth), Finish.SATIN_STEEL)

	def _blade(self, frame: Frame, teeth: Teeth) -> Surface:
		"""Both faces with their ground strip, and the wall round the outline."""
		outline, facets = self._ground(teeth)
		surface = Surface()
		for side in (1.0, -1.0):
			for facet in facets:
				corners = [frame.point(s, t, side * height) for s, t, height in facet]
				normal = (corners[1] - corners[0]).cross(corners[2] - corners[0]).normalized()
				if normal.dot(frame.w) * side < 0:
					normal.negate()
				surface.face([surface.vertex(corner, normal) for corner in corners])

		area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(outline, outline[1:] + outline[:1]))
		winding = 1.0 if area > 0 else -1.0
		for start, end in zip(outline, outline[1:] + outline[:1]):
			ds, dt = end[0] - start[0], end[1] - start[1]
			length = hypot(ds, dt)
			normal = frame.direction(dt / length * winding, -ds / length * winding, 0.0)
			corners = [(start, -start[2]), (end, -end[2]), (end, end[2]), (start, start[2])]
			surface.face([surface.vertex(frame.point(point[0], point[1], w), normal) for point, w in corners])
		return surface

	def _ground(self, teeth: Teeth) -> tuple[list[tuple[float, float, float]], list[list[tuple[float, float, float]]]]:
		"""The outline and the facets of one face, as s, t and the height above the middle of the blade.

		The outline runs along the back from the shank to the tip, then back along the teeth.
		"""
		back = BLADE.shank_width / 2
		tang, neck = BLADE.shank_halves
		lug_start, lug_end = BLADE.lugs
		last = BLADE.length - BLADE.tip
		full = BLADE.thickness / 2
		thin = full * BLADE.ground

		def edge(s: float) -> float:
			"""The line that the points of the teeth lie on."""
			share = max(0.0, (s - BLADE.teeth_start) / (BLADE.length - BLADE.teeth_start))
			return back - (BLADE.shank_width + (BLADE.tip_width - BLADE.shank_width) * share)

		def shank(side: float) -> list[tuple[float, float, float]]:
			"""The T shank on one side, from its end to where it opens into the blade."""
			corners = [
				(0.0, side * tang),
				(lug_start, side * tang),
				(lug_start, side * back),
				(lug_end, side * back),
				(lug_end, side * neck),
				(BLADE.shoulder, side * neck),
				(BLADE.shoulder, side * back),
			]
			return [(s, t, full) for s, t in corners]

		count = floor((last - BLADE.teeth_start) / teeth.pitch)
		first = last - count * teeth.pitch
		places = [first + index * teeth.pitch for index in range(count + 1)]
		gullets = [(s, edge(s) + teeth.depth, thin) for s in places]
		points = [(s + teeth.face * teeth.pitch, edge(s + teeth.face * teeth.pitch), thin) for s in places[:-1]]
		# Where the ground strip meets the flat, at its two ends.
		start = (first, edge(first) + teeth.depth + BLADE.bevel, full)
		end = (last, edge(last) + teeth.depth + BLADE.bevel, full)
		entry = (first - teeth.depth, edge(first - teeth.depth), full)
		tip = (BLADE.length, back, full)

		saw = [gullets[-1]]
		for index in reversed(range(count)):
			saw += [points[index], gullets[index]]
		outline = [*shank(1.0), tip, *saw, entry, *reversed(shank(-1.0))]

		flat = [*shank(1.0), tip, end, start, entry, *reversed(shank(-1.0))]
		sheet, triangles = self.geometry.sheets.triangulated([(s, t) for s, t, _ in flat], [])
		facets = [[(*sheet[index], full) for index in triangle] for triangle in triangles]
		facets += [[start, low, following] for low, following in zip(gullets, gullets[1:])]
		facets += [[start, gullets[-1], end], [entry, gullets[0], start], [tip, gullets[-1], end]]
		facets += [[gullets[index], points[index], gullets[index + 1]] for index in range(count)]
		return outline, facets
