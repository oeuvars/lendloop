"""The depth wheel on its thread, behind the iron."""

from __future__ import annotations

from math import ceil

import bpy  # noqa: F401  (must load before mathutils)

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import WHEEL
from .slope import Slope


class DepthWheel:
	"""A knurled rim, a web and a hub, turned about a thread that runs along the slope."""

	def __init__(self, geometry: Geometry, slope: Slope) -> None:
		self.geometry = geometry
		self._slope = slope

	def build(self) -> None:
		face = self._slope.face
		axis = Frame(face.point(0.0, 0.0, WHEEL.behind), face.u, face.v, face.w)
		self._thread(axis)
		self._rim(axis)
		self._disc(axis, "wheel-web", WHEEL.web, WHEEL.inner)
		self._disc(axis, "wheel-hub", WHEEL.hub[1], WHEEL.hub[0])

	def _thread(self, axis: Frame) -> None:
		"""Turns drawn as ridges round the rod, which reads as a thread at this size."""
		start, end = WHEEL.thread_span
		radius, depth = WHEEL.thread
		turns = ceil((end - start) / WHEEL.pitch)
		step = (end - start) / turns
		rise, fall = WHEEL.crest
		outline = [(start, 0.0), (start, radius - depth)]
		for turn in range(turns):
			low = start + turn * step
			outline += [(low + step * rise, radius), (low + step * fall, radius), (low + step, radius - depth)]
		outline.append((end, 0.0))
		surface = self.geometry.lathes.shaped(axis, outline, lambda _x, r, _turn: r, segments=WHEEL.segments)
		self.geometry.add("wheel-thread", surface, Finish.SATIN_STEEL)

	def _rim(self, axis: Frame) -> None:
		surface = self.geometry.lathes.knurl(
			axis,
			span=WHEEL.span,
			radius=WHEEL.radius,
			inner=WHEEL.inner,
			teeth=WHEEL.teeth,
			depth=WHEEL.tooth_depth,
		)
		self.geometry.add("wheel-rim", surface, Finish.SATIN_STEEL)

	def _disc(self, axis: Frame, name: str, half: float, radius: float) -> None:
		"""A round plate in the middle of the rim's span."""
		middle = sum(WHEEL.span) / 2
		edge = WHEEL.edge
		profile = self.geometry.paths.rounded(
			[
				(middle - half, 0.0, 0.0),
				(middle - half, radius, edge),
				(middle + half, radius, edge),
				(middle + half, 0.0, 0.0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
