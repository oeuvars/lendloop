"""The two flat steel bars with their teeth, one on the other, the upper one set a little back."""

from __future__ import annotations

from math import radians, tan

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Frame, PathPoint
from materials.types import Finish

from .constants import BLADE


class Blade:
	"""Cuts each bar from its outline and grinds a bevel on the edges that cut."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		away_x, away_y = BLADE.away
		lean = tan(radians(BLADE.lower_lean_deg))
		leaned = Vector((away_x * lean, away_y * lean, 1.0))
		for name, shift, span, teeth, flat in (
			("blade-lower", BLADE.shift, BLADE.lower_span, BLADE.lower_teeth, leaned),
			("blade-upper", 0.0, BLADE.upper_span, 1.0, Vector((0.0, 0.0, 1.0))),
		):
			outline = self.geometry.paths.rounded(self._corners(BLADE.first_tooth + shift, teeth))
			body, ground = self._bar(outline, span, flat.normalized())
			self.geometry.add(name, body, Finish.SATIN_STEEL)
			# Freshly ground steel is paler than the blasted flats.
			self.geometry.add(f"{name}-bevels", ground, Finish.SATIN_ALUMINIUM)
		self.geometry.add("blade-spacer", self._spacer(), Finish.MATTE_BLACK)

	def _spacer(self) -> Surface:
		"""The black plate between the bars, which draws a dark line between them."""
		half, low, high = BLADE.half_width - BLADE.spacer_inset, BLADE.lower_span[1], BLADE.upper_span[0]
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		nose = BLADE.nose + BLADE.nose_round
		outline = self.geometry.paths.box(((nose + BLADE.root) / 2, 0.0), (BLADE.root - nose, 2 * half), BLADE.ease)
		return self.geometry.slabs.build(frame, outline, span=(low, high), bevel=BLADE.spacer_edge)

	def _corners(self, first: float, length: float) -> list[Corner]:
		"""The outline seen from above: out along the camera's side and back along the far one."""
		half, nose = BLADE.half_width, BLADE.nose_round
		near: list[Corner] = []
		far: list[Corner] = []
		for index in range(BLADE.teeth):
			start = first + index * BLADE.pitch
			near += [(start + along, -(half + out * length), fillet) for along, out, fillet in BLADE.tooth]
			far += [(start + along, half + out * length, fillet) for along, out, fillet in BLADE.tooth]
		return [
			(BLADE.nose, -half, nose),
			*near,
			(BLADE.root, -half, BLADE.ease),
			(BLADE.root, half, BLADE.ease),
			*reversed(far),
			(BLADE.nose, half, nose),
		]

	def _width(self, point: PathPoint) -> float:
		"""Width of the bevel at a point: whole on the flanks of a tooth, a chamfer everywhere else."""
		if abs(point.y) <= BLADE.half_width + BLADE.ease:
			return BLADE.ease
		share = min(abs(point.nx) / BLADE.cutting, 1.0)
		return BLADE.ease + (BLADE.bevel - BLADE.ease) * share

	def _bar(
		self, outline: list[PathPoint], span: tuple[float, float], flat_normal: Vector
	) -> tuple[Surface, Surface]:
		"""Underside, wall and top, and apart from them the bevel. Each band has its own vertices."""
		low, high = span
		widths = [self._width(point) for point in outline]
		depths = [BLADE.ease + (BLADE.bevel_depth - BLADE.ease) * (width - BLADE.ease) / (BLADE.bevel - BLADE.ease)
			for width in widths]
		surface, ground = Surface(), Surface()

		def ring(levels: list[float], insets: list[float], normals: list[Vector], onto: Surface = surface) -> list[int]:
			return [
				onto.vertex(Vector((p.x - p.nx * inset, p.y - p.ny * inset, level)), normal)
				for p, level, inset, normal in zip(outline, levels, insets, normals)
			]

		count = len(outline)
		flat = [0.0] * count
		sides = [Vector((p.nx, p.ny, 0.0)) for p in outline]
		slopes = [
			Vector((p.nx * depth, p.ny * depth, width)).normalized()
			for p, width, depth in zip(outline, widths, depths)
		]
		breaks = [high - depth for depth in depths]
		surface.face(ring([low] * count, flat, [Vector((0.0, 0.0, -1.0))] * count))
		surface.bridge(ring([low] * count, flat, sides), ring(breaks, flat, sides))
		ground.bridge(ring(breaks, flat, slopes, ground), ring([high] * count, widths, slopes, ground))
		surface.face(ring([high] * count, widths, [flat_normal] * count))
		return surface, ground
