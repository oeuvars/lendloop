"""Off-white handle with its part lines, the trigger recess and the direction button."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Extrusion, Frame, PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import BARREL, BATTERY, HANDLE, PART_LINE, REVERSE, TRIGGER


class Handle:
	"""Two half shells split down the front and back, around a black core."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		for name, side in (("handle-near", -1.0), ("handle-far", 1.0)):
			self._shell(name, side)
		self._core()
		self._button()

	@property
	def _bottom(self) -> float:
		return BATTERY.upper_span[1] + PART_LINE.width

	def _top(self, across: float) -> float:
		"""Height at which the handle stops under the barrel, leaving the shadow gap."""
		return -(((BARREL.radius + HANDLE.gap) ** 2 - across**2) ** 0.5)

	def _path(self, side: float) -> tuple[PathPoint, ...]:
		"""Half of the section as (x, y), from the front part line round to the rear one."""
		length, width = HANDLE.section
		front, rear = HANDLE.center_x - length / 2, HANDLE.center_x + length / 2
		half, corner, edge = width / 2, HANDLE.corner, HANDLE.part_edge
		groove = PART_LINE.width / 2
		points: list[PathPoint] = []

		def turn(center: tuple[float, float], radius: float, start: float, end: float, steps: int) -> None:
			"""An arc with angles measured in (x, side times y)."""
			for step in range(steps + 1):
				angle = start + (end - start) * step / steps
				x, y = cos(angle), sin(angle) * side
				points.append(PathPoint(center[0] + radius * x, center[1] * side + radius * y, x, y))

		def line(start: tuple[float, float], end: tuple[float, float], normal: tuple[float, float]) -> None:
			steps = max(1, round(((end[0] - start[0]) ** 2 + (end[1] - start[1]) ** 2) ** 0.5 / HANDLE.column))
			for step in range(1, steps):
				share = step / steps
				points.append(
					PathPoint(
						start[0] + (end[0] - start[0]) * share,
						(start[1] + (end[1] - start[1]) * share) * side,
						normal[0],
						normal[1] * side,
					)
				)

		flat = half - corner
		turn((front + edge, groove + edge), edge, 3 * pi / 2, pi, HANDLE.part_steps)
		line((front, groove + edge), (front, flat), (-1.0, 0.0))
		turn((front + corner, flat), corner, pi, pi / 2, HANDLE.corner_steps)
		line((front + corner, half), (rear - corner, half), (0.0, 1.0))
		turn((rear - corner, flat), corner, pi / 2, 0.0, HANDLE.corner_steps)
		line((rear, flat), (rear, groove + edge), (1.0, 0.0))
		turn((rear - edge, groove + edge), edge, 0.0, -pi / 2, HANDLE.part_steps)
		return tuple(points)

	def _recess_station(self, onto: Extrusion, across: float) -> float:
		"""Length along the front of the path at which it reaches a distance across."""
		for index in range(1, len(onto.path)):
			low, high = abs(onto.path[index - 1].y), abs(onto.path[index].y)
			if low <= across <= high and high > low:
				share = (across - low) / (high - low)
				return onto.stations[index - 1] + share * (onto.stations[index] - onto.stations[index - 1])
		raise ValueError(f"The front of the handle never reaches {across} across")

	def _shell(self, name: str, side: float) -> None:
		onto = Extrusion(self.axis.plan, self._path(side))
		sheets = self.geometry.sheets
		edge, lip = HANDLE.edge, TRIGGER.lip
		bottom = self._bottom + edge

		def crest(u: float) -> float:
			return self._top(onto.section(u).y) - edge

		# The sides of the recess lean in toward the bottom, following the trigger.
		lower, upper = (width / 2 + TRIGGER.gap for width in TRIGGER.width)
		low = TRIGGER.span[0] - TRIGGER.gap
		inner = (self._recess_station(onto, lower), self._recess_station(onto, upper))
		outer = tuple(self._recess_station(onto, half + TRIGGER.side_lip) for half in (lower, upper))
		window = self._window(inner, low, crest(inner[1]))
		rim = self._window(outer, low - lip, crest(outer[1]))

		# The recess opens into the part line and into the gap under the barrel, so it is
		# a notch out of the upper front corner of the outline.
		behind = [u for u in onto.stations if u > outer[1]]
		outline = [(u, bottom) for u in onto.stations]
		outline += [(u, crest(u)) for u in reversed(behind)]
		outline += rim
		surface = sheets.placed(sheets.sliced(sheets.triangulated(outline, []), step=HANDLE.column), onto)

		self._edge(surface, onto, [outer[1], *behind], crest, rise=1.0)
		self._edge(surface, onto, onto.stations, lambda _u: bottom, rise=-1.0)
		self.geometry.add(name, surface, Finish.OFF_WHITE_PLASTIC)
		self.geometry.add(f"{name}-recess", self._recess(onto, window, rim, side), Finish.MATTE_BLACK)

	def _window(self, sides: tuple[float, float], low: float, top: float) -> list[tuple[float, float]]:
		"""The recess in one half shell as (u, v), from the top of its side down to the part line.

		sides are how far round the shell its side stands at the bottom and at the top.
		"""
		radius = TRIGGER.recess_corner
		bottom, crown = sides
		points = [(crown, top)]
		for step in range(HANDLE.recess_steps + 1):
			angle = -pi / 2 * step / HANDLE.recess_steps
			points.append((bottom - radius + radius * cos(angle), low + radius + radius * sin(angle)))
		points.append((0.0, low))
		return points

	def _edge(self, surface: Surface, onto: Extrusion, stations: list[float], level, *, rise: float) -> None:
		"""Rounds the shell over toward the barrel (rise 1) or the battery (rise -1)."""
		rings = []
		for step in range(HANDLE.edge_steps + 1):
			angle = pi / 2 * step / HANDLE.edge_steps
			ring = []
			for u in stations:
				inset = -HANDLE.edge * (1 - cos(angle))
				position = onto.point(u, level(u) + rise * HANDLE.edge * sin(angle), inset)
				ring.append(surface.vertex(position, onto.direction(u, 0.0, rise * sin(angle), cos(angle))))
			rings.append(ring)
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second, closed=False)

	def _recess(
		self,
		onto: Extrusion,
		window: list[tuple[float, float]],
		rim: list[tuple[float, float]],
		side: float,
	) -> Surface:
		"""A chamfer from the shell into the window, then walls straight back to the core."""
		surface = Surface()

		def inward(index: int) -> Vector:
			"""Direction from a wall toward the middle of the recess."""
			before = window[max(index - 1, 0)]
			after = window[min(index + 1, len(window) - 1)]
			along, up = after[0] - before[0], after[1] - before[1]
			# u grows away from the part line, which is toward side on the y axis.
			return Vector((0.0, up * side, -along)).normalized()

		outer = [surface.vertex(onto.point(u, v, 0.0), onto.direction(u, 0.0, 0.0, 1.0)) for u, v in rim]
		lips, walls = [], []
		for index, (u, v) in enumerate(window):
			position = onto.point(u, v, 0.0)
			position.x += TRIGGER.lip
			normal = inward(index)
			lips.append(surface.vertex(position, normal))
			walls.append(surface.vertex(Vector((HANDLE.core_front, position.y, position.z)), normal))
		surface.bridge(outer, lips, closed=False)
		surface.bridge(lips, walls, closed=False)
		return surface

	def _core(self) -> None:
		length, width = HANDLE.section
		rear = HANDLE.center_x + length / 2 - HANDLE.core_inset
		front = HANDLE.core_front
		outline = self.geometry.paths.box(
			((front + rear) / 2, 0.0),
			(rear - front, width - 2 * HANDLE.core_inset),
			(HANDLE.core_corner, HANDLE.corner - HANDLE.core_inset, HANDLE.corner - HANDLE.core_inset, HANDLE.core_corner),
		)
		self.geometry.add(
			"handle-core",
			self.geometry.slabs.build(
				self.axis.plan,
				outline,
				span=(self._bottom - HANDLE.core_drop, -BARREL.radius + HANDLE.core_rise),
				bevel=HANDLE.core_edge,
			),
			Finish.MATTE_BLACK,
		)

	def _button(self) -> None:
		x, z = REVERSE.position
		flank = HANDLE.section[1] / 2
		end = flank + REVERSE.proud
		through = Frame(Vector((x, 0.0, z)), Vector((0, 1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)))
		profile = self.geometry.paths.rounded(
			[
				(-end, 0.0, 0),
				(-end, REVERSE.radius, REVERSE.edge),
				(end, REVERSE.radius, REVERSE.edge),
				(end, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add("reverse-button", self.geometry.lathes.build(through, profile), Finish.MATTE_BLACK)
		for name, side in (("reverse-gap-near", 1.0), ("reverse-gap-far", -1.0)):
			face = self.axis.flank(side, flank)
			center = face.point(side * x, z, 0.0)
			self.geometry.add(
				name,
				self.geometry.lettering.dot(
					frame=Frame(center, face.u, face.v, face.w), radius=REVERSE.radius + REVERSE.gap, segments=REVERSE.gap_segments
				),
				Finish.MATTE_BLACK,
			)
