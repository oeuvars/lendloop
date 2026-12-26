"""The bow of drawn tube at the top, its black grip, the sleeves at its feet and the trigger."""

from __future__ import annotations

from fittings import Fittings, GripSpec
from geometry import Geometry
from geometry.types import Corner, Frame
from materials.types import Finish

from .constants import HANDLE
from .lean import Lean
from .prisms import Prisms


class Handle:
	"""Sweeps the bow up the line of the upright and across, and dresses it with grip and trigger."""

	def __init__(self, geometry: Geometry, fittings: Fittings, lean: Lean, prisms: Prisms) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._lean = lean
		self._prisms = prisms

	def build(self) -> None:
		self._bow()
		for side, sign in (("near", -1.0), ("far", 1.0)):
			self._ferrule(side, sign * HANDLE.half_span)
		self._grip()
		self._trigger()

	def _bow(self) -> None:
		low, high = HANDLE.heights
		line, half, bend = HANDLE.line, HANDLE.half_span, HANDLE.bend
		point = self._lean.point
		corners = [
			(point(line, -half, low), 0.0),
			(point(line, -half, high), bend),
			(point(line, half, high), bend),
			(point(line, half, low), 0.0),
		]
		stations = self.geometry.bends.line(corners, spacing=HANDLE.spacing)
		self.geometry.add("handle-bow", self.geometry.sweeps.round(stations, HANDLE.radius), Finish.DRAWN_STEEL)

	def _ferrule(self, side: str, y: float) -> None:
		start, end = HANDLE.ferrule_span
		radius, edge = HANDLE.ferrule_radius, HANDLE.ferrule_edge
		corners: list[Corner] = [(start, 0.0, 0), (start, radius, edge), (end, radius, edge), (end, 0.0, 0)]
		up = self._lean.direction(0.0, 0.0, 1.0)
		across = self._lean.direction(1.0, 0.0, 0.0)
		frame = Frame(self._lean.point(HANDLE.line, y, 0.0), up, across, up.cross(across))
		surface = self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add(f"handle-ferrule-{side}", surface, Finish.MATTE_BLACK)

	def _grip(self) -> None:
		start = self._lean.point(HANDLE.line, -HANDLE.grip_half_length, HANDLE.heights[1])
		self._fittings.grip(
			GripSpec(
				name="handle-grip",
				start=tuple(start),
				heading=(0.0, 1.0, 0.0),
				length=2 * HANDLE.grip_half_length,
				radius=HANDLE.grip_radius,
				grooves=0,
			)
		)

	def _trigger(self) -> None:
		outline, half, edge = HANDLE.trigger, HANDLE.trigger_half_width, HANDLE.trigger_edge
		solid = self._prisms.upright(outline, half_width=half, edge=edge)
		cell = HANDLE.trigger_cell
		bounds = self._lean.bounds(outline, half, room=cell * 2)
		surface = self.geometry.solids.mesh(self._lean.field(solid), bounds, cell=cell)
		self.geometry.add("handle-trigger", surface, Finish.MATTE_BLACK)
