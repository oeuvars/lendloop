"""The rubber nose at the low end and the stop at the top."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner
from materials.types import Finish

from .constants import NOSE, RAMP, SIDES, STOP
from .parts import Parts


class Ends:
	"""Two black mouldings as wide as the ramp."""

	def __init__(self, geometry: Geometry, parts: Parts) -> None:
		self.geometry = geometry
		self._parts = parts

	def build(self, name: str, origin: Vector) -> None:
		self._nose(f"{name}-nose", origin)
		self._stop(f"{name}-stop", origin)

	def _nose(self, name: str, origin: Vector) -> None:
		start, end = NOSE.span
		outline = self.geometry.paths.rounded(
			[
				(start, 0.0, NOSE.corner),
				(end, 0.0, NOSE.corner),
				(end, NOSE.heel, NOSE.corner),
				(start, NOSE.lip, NOSE.corner),
			]
		)
		self._parts.slab(name, origin, outline, width=self._width(), edge=NOSE.edge, finish=Finish.MATTE_BLACK)

	def _stop(self, name: str, origin: Vector) -> None:
		"""A block whose face toward the wheel is hollowed, with two grooves across its middle."""
		reach = self._width() / 2 - STOP.cheek / 2
		cheek = self.geometry.paths.rounded(self._stop_corners(points=STOP.cheek_points))
		for side, sign in SIDES.items():
			at = origin + Vector((0.0, sign * reach, 0.0))
			self._parts.slab(
				f"{name}-cheek-{side}", at, cheek, width=STOP.cheek, edge=STOP.cheek_edge, finish=Finish.MATTE_BLACK
			)
		corners = self._stop_corners(points=STOP.points, inset=STOP.inset, grooves=STOP.grooves)
		middle = self.geometry.paths.rounded(corners)
		width = self._width() - 2 * (STOP.cheek - STOP.tuck)
		self._parts.slab(f"{name}-middle", origin, middle, width=width, edge=STOP.edge, finish=Finish.MATTE_BLACK)

	def _width(self) -> float:
		return 2 * (RAMP.inner + RAMP.wall + RAMP.overhang)

	def _stop_corners(
		self, *, points: int, inset: float = 0.0, grooves: tuple[float, ...] = ()
	) -> list[Corner]:
		"""The side view of the stop, all of it drawn in by inset."""
		foot, head = STOP.span[0] + inset, STOP.span[1] - inset
		low_x, high_x = STOP.face[0] + inset, STOP.face[1] + inset
		back = STOP.back - inset

		def face(share: float, depth: float = 0.0) -> tuple[float, float]:
			"""A point of the face at a share of its height, pushed in by depth."""
			x = low_x + (high_x - low_x) * share + STOP.hollow * 4 * share * (1 - share)
			return (x + depth, foot + (head - foot) * share)

		def between(high: float, low: float) -> list[Corner]:
			"""Points of the smooth face strictly between two shares of its height, from the higher down."""
			return [(*face(high + (low - high) * step / points), None) for step in range(1, points)]

		corners: list[Corner] = [(low_x, foot, STOP.groove_corner), (back, foot, STOP.corner)]
		corners += [(back, head, STOP.corner), (high_x, head, STOP.corner)]
		upper = 1.0
		for groove in sorted(grooves, reverse=True):
			top, bottom = groove + STOP.groove / 2, groove - STOP.groove / 2
			corners += between(upper, top)
			for share, depth in ((top, 0.0), (top, STOP.groove_depth), (bottom, STOP.groove_depth), (bottom, 0.0)):
				corners.append((*face(share, depth), STOP.groove_corner))
			upper = bottom
		return corners + between(upper, 0.0)
