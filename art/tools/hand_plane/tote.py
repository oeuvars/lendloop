"""The black rear handle and the steel nut in its head."""

from __future__ import annotations

from math import ceil, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.splines import Spline
from geometry.surface import Surface
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import TOTE


class Tote:
	"""Oval rings square to a curved line, closed by a dome with a counterbore.

	Each ring has its own half depth toward the toe and toward the heel, which makes
	the flared foot, the waist and the horn at the head.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		places = [0.0]
		for before, after in zip(TOTE.stations, TOTE.stations[1:]):
			places.append(places[-1] + float(np.hypot(after[0] - before[0], after[1] - before[1])))
		self._length = places[-1]
		self._spline = Spline(
			tuple((place, *station) for place, station in zip(places, TOTE.stations)), level=False
		)

	def build(self) -> None:
		surface = Surface(crease_deg=TOTE.crease_deg)
		rings = [[surface.vertex(self._middle(0.0))]]
		count = ceil(self._length / TOTE.spacing)
		for step in range(count + 1):
			place = self._length * step / count
			_, _, toe, heel, side = (float(value) for value in self._spline.at(place))
			rings.append(self._ring(surface, self._middle(place), self._heading(place), toe, heel, side))
		rings.extend(self._head(surface))
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second)
		self.geometry.add("tote", surface, Finish.TURNED_BLACK)
		self._nut()

	def _middle(self, place: float) -> Vector:
		x, z, *_ = self._spline.at(place)
		return Vector((float(x), 0.0, float(z)))

	def _heading(self, place: float) -> Vector:
		"""Unit direction of the line through the rings."""
		probe = TOTE.spacing / 4
		low, high = max(place - probe, 0.0), min(place + probe, self._length)
		return (self._middle(high) - self._middle(low)).normalized()

	def _ring(
		self, surface: Surface, middle: Vector, heading: Vector, toe: float, heel: float, side: float
	) -> list[int]:
		"""A ring square to heading. Its two halves share their tangent where they meet."""
		toward_toe = Vector((-heading.z, 0.0, heading.x))
		ring = []
		for step in range(TOTE.segments):
			angle = 2 * pi * step / TOTE.segments
			depth = cos(angle) * (toe if cos(angle) > 0 else heel)
			ring.append(surface.vertex(middle + toward_toe * depth + Vector((0.0, sin(angle) * side, 0.0))))
		return ring

	def _head(self, surface: Surface) -> list[list[int]]:
		"""The dome over the last station, the round lip of the counterbore, its wall and its floor."""
		middle, heading = self._middle(self._length), self._heading(self._length)
		_, _, toe, heel, side = (float(value) for value in self._spline.at(self._length))
		reach = (1.0 - TOTE.crown_share**2) ** 0.5
		rings = []
		for step in range(1, TOTE.crown_steps + 1):
			share = reach * step / TOTE.crown_steps
			kept = (1.0 - share**2) ** 0.5
			rings.append(
				self._ring(
					surface, middle + heading * (TOTE.crown * share), heading, toe * kept, heel * kept, side * kept
				)
			)
		top = middle + heading * (TOTE.crown * reach)
		radius = TOTE.bore_radius
		rings.append(self._ring(surface, top, heading, radius, radius, radius))
		floor = top - heading * TOTE.bore_depth
		rings.append(self._ring(surface, floor, heading, radius, radius, radius))
		rings.append([surface.vertex(floor)])
		return rings

	def _nut(self) -> None:
		middle, heading = self._middle(self._length), self._heading(self._length)
		reach = TOTE.crown * (1.0 - TOTE.crown_share**2) ** 0.5
		axis = Frame(
			middle + heading * (reach - TOTE.bore_depth),
			heading,
			Vector((0.0, 1.0, 0.0)),
			heading.cross(Vector((0.0, 1.0, 0.0))),
		)
		head = self.geometry.paths.domed(
			end=TOTE.bore_depth, radius=TOTE.nut_radius, edge=TOTE.nut_edge, dome=TOTE.nut_dome
		)
		profile = [PathPoint(0.0, TOTE.nut_radius, 0.0, 1.0), *head]
		self.geometry.add("tote-nut", self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)
