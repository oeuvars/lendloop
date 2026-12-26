"""The black pistol grip: one flowing body from the collar over a bend into its handle, with guard and trigger."""

from __future__ import annotations

from math import atan2, cos, hypot, pi, radians, sin, tau

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.splines import Spline
from geometry.types import Frame, PathPoint, Section, Station
from materials.types import Finish

from .constants import GUN, LANCE


class Gun:
	"""Its spine runs straight up the line of the lance and bends back into the handle.

	Places on it are counted along the spine from the collar. Its underside is the side of the trigger.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._foot = Vector(LANCE.foot)
		self._way = (Vector(LANCE.head) - self._foot).normalized()
		self._straight = LANCE.barrel
		self._length = LANCE.barrel + GUN.bend + GUN.tail
		self._sections = Spline(GUN.sections, level=True)

	@property
	def collar(self) -> Vector:
		"""The point of the line of the lance where the gun begins."""
		return Vector(LANCE.head) - self._way * LANCE.barrel

	@property
	def outlet(self) -> tuple[Vector, Vector]:
		"""The middle of the flat foot of the handle and the way out of it."""
		point, way = self._spine(self._length)
		return point, way

	def build(self) -> None:
		self._grip()
		self._guard()
		self._trigger()

	def _spine(self, reach: float) -> tuple[Vector, Vector]:
		"""Point and heading of the spine. The heading eases from that of the lance to that of the handle."""
		steps = max(1, round(reach / GUN.step))
		point = self.collar
		first = np.arctan2(self._way.z, self._way.x)
		last = radians(GUN.handle_deg)
		for step in range(steps):
			at = reach * (step + 0.5) / steps
			share = float(self.geometry.fields.eased(at, start=self._straight, end=self._straight + GUN.bend))
			angle = first + (last - first) * share
			point = point + Vector((cos(angle), 0.0, sin(angle))) * (reach / steps)
		share = float(self.geometry.fields.eased(reach, start=self._straight, end=self._straight + GUN.bend))
		angle = first + (last - first) * share
		return point, Vector((cos(angle), 0.0, sin(angle)))

	def _under(self, way: Vector) -> Vector:
		"""Square to the spine, toward the side of the trigger."""
		return Vector((way.z, 0.0, -way.x))

	def _section(self, point: Vector, way: Vector, half: float, across: float, power: float) -> Section:
		"""A superellipse square to the spine: half high in the side view and across wide."""
		frame = Frame(point, Vector((0.0, 1.0, 0.0)), -self._under(way), way)
		outline = []
		for turn in range(GUN.segments):
			angle = 2 * pi * turn / GUN.segments
			x = across * np.sign(cos(angle)) * abs(cos(angle)) ** (2 / power)
			y = half * np.sign(sin(angle)) * abs(sin(angle)) ** (2 / power)
			nx = np.sign(x) * abs(x / across) ** (power - 1) / across
			ny = np.sign(y) * abs(y / half) ** (power - 1) / half
			size = float(np.hypot(nx, ny))
			outline.append(PathPoint(float(x), float(y), float(nx / size), float(ny / size)))
		return Section(frame, outline)

	def _grip(self) -> None:
		start, end = GUN.ends
		inner = np.linspace(start, self._length - end, GUN.rings)
		sections = []
		for reach in (0.0, *inner, self._length):
			point, way = self._spine(float(reach))
			half, across = (float(value) for value in self._sections.at(reach / self._length))
			sections.append(self._section(point, way, half, across, GUN.power))
		surface = self.geometry.lofts.build(sections, bevel=GUN.ends)
		self.geometry.add("gun", surface, Finish.TURNED_BLACK)

	def _seated(self, reach: float) -> Vector:
		"""A point just inside the underside of the grip."""
		point, way = self._spine(reach)
		half = float(self._sections.at(reach / self._length)[0])
		return point + self._under(way) * (half - GUN.sink)

	def _band(self, name: str, stations: list[Station], sections: tuple[float, float, float], finish: Finish) -> None:
		half, across, power = sections
		loft = [self._section(station.point, station.heading, half, across, power) for station in stations]
		self.geometry.add(name, self.geometry.lofts.build(loft, bevel=GUN.tip), finish)

	def _guard(self) -> None:
		"""A flat band in one circular arc from under the barrel to the foot of the handle."""
		front, back = (self._seated(share * self._length) for share in GUN.guard_from_to)
		share, depth = GUN.guard_bow
		point, way = self._spine(share * self._length)
		stations = self._arc(front, point + self._under(way) * depth, back)
		self._band("gun-guard", stations, GUN.band, Finish.TURNED_BLACK)

	def _arc(self, start: Vector, via: Vector, end: Vector) -> list[Station]:
		"""The circle of the side view from start through via to end."""
		(ax, az), (bx, bz), (cx, cz) = ((point.x, point.z) for point in (start, via, end))
		area = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz))
		squares = [x * x + z * z for x, z in ((ax, az), (bx, bz), (cx, cz))]
		x = (squares[0] * (bz - cz) + squares[1] * (cz - az) + squares[2] * (az - bz)) / area
		z = (squares[0] * (cx - bx) + squares[1] * (ax - cx) + squares[2] * (bx - ax)) / area
		radius = hypot(ax - x, az - z)
		first, middle, last = (atan2(pz - z, px - x) for px, pz in ((ax, az), (bx, bz), (cx, cz)))
		# The way round from the start that meets the middle before the end.
		turn = (last - first) % tau
		if (middle - first) % tau > turn:
			turn -= tau
		count = max(2, round(abs(turn) * radius / GUN.step))
		sense = 1.0 if turn > 0 else -1.0
		stations = []
		for index in range(count + 1):
			angle = first + turn * index / count
			point = Vector((x + radius * cos(angle), start.y, z + radius * sin(angle)))
			heading = Vector((-sin(angle) * sense, 0.0, cos(angle) * sense))
			stations.append(Station(point, heading, radius * abs(turn) * index / count))
		return stations

	def _trigger(self) -> None:
		"""A curved blade that hangs free inside the loop."""
		share, *drops = GUN.trigger
		point, way = self._spine(share * self._length)
		under = self._under(way)
		points = [self._seated(share * self._length)]
		points += [point + under * depth + way * back for depth, back in drops]
		headings = ((points[1] - points[0]).normalized(), (points[-1] - points[-2]).normalized())
		line = self.geometry.sweeps.line(points, headings=headings, spacing=GUN.step)
		self._band("gun-trigger", line, GUN.blade, Finish.MATTE_BLACK)
