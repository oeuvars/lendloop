"""The spreader bars, their pins and the latch."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Grip, PathPoint
from materials.types import Finish

from .constants import FRONT_LEG, LATCH, REAR_LEG, SIDES, SPREADER
from .leans import Leans


class Spreaders:
	"""Two flat steel bars with crowned faces from stile to stile, hinged in the middle, on the near side.

	The far side is left out. From the camera its bars lie behind the treads and show only as loose grey pieces,
	which no height of the bars can help.

	Distances along X run outward from the middle of the ladder. The bar on the front
	stile lies outside the one on the rear stile, so that they can cross at the joint.
	"""

	def __init__(self, geometry: Geometry, leans: Leans) -> None:
		self.geometry = geometry
		self._leans = leans

	def build(self) -> None:
		self._bar("spreader-bar-front-near", (self._front_y, self._joint_y), self._outer_bar[0])
		self._bar("spreader-bar-rear-near", (self._joint_y, self._rear_y), self._inner_bar[0])
		self._pin("spreader-pin-front-near", self._front_y, FRONT_LEG.outer_face)
		self._pin("spreader-pin-rear-near", self._rear_y, REAR_LEG.outer_face, over=self._inner_bar)
		self._latch()

	@property
	def _front_y(self) -> float:
		return self._leans.front.y(SPREADER.level)

	@property
	def _rear_y(self) -> float:
		return self._leans.rear.y(SPREADER.level)

	@property
	def _joint_y(self) -> float:
		return (self._front_y + self._rear_y) / 2

	@property
	def _outer_bar(self) -> tuple[float, float]:
		"""Back and face of the front bar along X."""
		back = FRONT_LEG.outer_face + SPREADER.clearance
		return back, back + SPREADER.thickness

	@property
	def _inner_bar(self) -> tuple[float, float]:
		"""Back and face of the rear bar along X, right behind the front bar."""
		face = self._outer_bar[0]
		return face - SPREADER.thickness, face

	def _bar(self, name: str, ends: tuple[float, float], back: float) -> None:
		"""A flat bar with a crowned face from one pin to the other, with a round end about each."""
		low, high = ends
		sign = SIDES["near"]
		outward, up, rearward = Vector((sign, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((0.0, 1.0, 0.0))
		section = self._section()
		origin = Vector((sign * back, low, SPREADER.level))
		bar = self.geometry.slabs.build(
			Frame(origin, up, outward, rearward), section, span=(0.0, high - low), bevel=SPREADER.end_edge
		)
		for y in (low, high):
			axis = Frame(Vector((sign * back, y, SPREADER.level)), outward, up, rearward)
			bar.merge(self.geometry.lathes.build(axis, self._turned(section)))
		self.geometry.add(name, bar, Finish.SATIN_STEEL)

	def _section(self) -> list[PathPoint]:
		"""The section of a bar in (up, outward) from the middle of its back, with its face crowned."""
		paths = self.geometry.paths
		box = paths.box((0.0, SPREADER.thickness / 2), (SPREADER.height, SPREADER.thickness), SPREADER.edge)
		return paths.crowned(
			paths.densified(box, SPREADER.spacing),
			half=SPREADER.height / 2,
			face=SPREADER.thickness,
			rise=SPREADER.crown,
		)

	def _turned(self, section: list[PathPoint]) -> list[PathPoint]:
		"""The upper half of a section as a lathe profile about the pin, closed at both poles.

		The round end it makes meets the straight part of the bar without a step.
		"""
		half = [
			PathPoint(point.y, point.x, point.ny, point.nx) for point in section if point.x > SPREADER.end_edge
		]
		face = SPREADER.thickness + SPREADER.crown
		return [PathPoint(0.0, 0.0, -1.0, 0.0), *half, PathPoint(face, 0.0, 1.0, 0.0)]

	def _pin(self, name: str, y: float, face: float, *, over: tuple[float, float] | None = None) -> None:
		"""A round pin from inside a face out past the bar it holds, by default the front bar."""
		start = face - SPREADER.pin_sink
		end = (over or self._outer_bar)[1] + SPREADER.pin_head
		axis = self._leans.plan(y=y, z=SPREADER.level, outward=SIDES["near"])
		profile = self.geometry.paths.rounded(
			[
				(start, 0.0, 0),
				(start, SPREADER.pin_radius, SPREADER.end_edge),
				(end, SPREADER.pin_radius, SPREADER.pin_edge),
				(end, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _latch(self) -> None:
		span = (self._inner_bar[0] - LATCH.behind, self._outer_bar[1] + SPREADER.crown + LATCH.proud)
		latch = self.geometry.add(
			"latch",
			self.geometry.sliders.build(
				self._leans.side_view(outward=SIDES["near"]),
				center=(self._joint_y, SPREADER.level),
				size=LATCH.size,
				span=span,
				corner=LATCH.corner,
				edge=LATCH.edge,
				grip=Grip(LATCH.grip_lines, LATCH.grip_pitch, LATCH.grip_line, LATCH.grip_depth),
			),
			Finish.ORANGE_PLASTIC,
		)
		# The satin metal round it would otherwise mirror the orange as a pink stain.
		latch.visible_glossy = False
