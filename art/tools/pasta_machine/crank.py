"""The crank: a black bush and a steel hub on the far cheek, the bent arm and the orange knob on its pin."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import PathPoint
from materials.types import Finish

from .constants import CHEEKS, CRANK
from .profiles import Profiles


class Crank:
	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		self._hub()
		self._arm()
		self._knob()

	def _hub(self) -> None:
		y, z = CRANK.hub
		face = CHEEKS.inner + CHEEKS.thickness
		axis = self._profiles.axis((face, y, z), (1.0, 0.0, 0.0))
		self._profiles.turned(
			"crank-bush",
			axis,
			[
				(-CHEEKS.step_lip, CRANK.bush_radius, 0),
				(CRANK.bush_height, CRANK.bush_radius, CRANK.edge),
				(CRANK.bush_height, 0.0, 0),
			],
			Finish.TURNED_BLACK,
		)
		length = CRANK.hub_end - face
		self._profiles.turned(
			"crank-hub",
			axis,
			[(0.0, CRANK.hub_radius, 0), (length, CRANK.hub_radius, CRANK.edge), (length, 0.0, 0)],
			Finish.SATIN_STEEL,
		)

	def _arm(self) -> None:
		start, bend, end = (Vector(point) for point in (CRANK.start, CRANK.bend, CRANK.end))
		stations = self.geometry.bends.line(
			[(start, 0.0), (bend, CRANK.bend_radius), (end, 0.0)], spacing=CRANK.spacing
		)
		self.geometry.add("crank-arm", self.geometry.sweeps.round(stations, CRANK.arm_radius), Finish.SATIN_STEEL)
		leaving = (bend - start).normalized()
		radius, height = CRANK.collar
		foot = start + leaving * CRANK.hub_radius
		self._profiles.rod(
			"crank-collar",
			tuple(foot - leaving * CRANK.edge),
			tuple(foot + leaving * height),
			radius,
			CRANK.edge,
			Finish.SATIN_STEEL,
		)

	def _knob(self) -> None:
		end = Vector(CRANK.end)
		axis = self._profiles.axis(CRANK.end, (1.0, 0.0, 0.0))
		reach = CRANK.eye_radius
		self._profiles.turned(
			"crank-eye",
			axis,
			[
				(-reach, 0.0, 0),
				(-reach, reach, reach * 0.9),
				(CRANK.washer[1], reach, CRANK.edge),
				(CRANK.washer[1], 0.0, 0),
			],
			Finish.SATIN_STEEL,
		)
		radius, low, high = CRANK.washer
		self._profiles.rod(
			"crank-washer",
			tuple(end + Vector((low - CRANK.edge / 2, 0.0, 0.0))),
			tuple(end + Vector((high + CRANK.edge / 2, 0.0, 0.0))),
			radius,
			CRANK.edge,
			Finish.SATIN_STEEL,
		)
		knob = self._profiles.lathed("crank-knob", axis, self._knob_profile(), Finish.ORANGE_PLASTIC)
		# The steel and the off-white round it would otherwise take a pink cast.
		knob.visible_glossy = False
		knob.visible_diffuse = False
		top = CRANK.knob[-1][0]
		dome = self.geometry.paths.domed(
			end=top + CRANK.button_height, radius=CRANK.button, edge=CRANK.edge, dome=CRANK.button * 1.6
		)
		profile = [PathPoint(top - CRANK.edge, CRANK.button, 0.0, 1.0), *dome]
		self._profiles.lathed("crank-button", axis, profile, Finish.SATIN_STEEL)

	def _knob_profile(self) -> list[PathPoint]:
		"""A smooth waisted line between two flat ends, as (along the pin, radius)."""
		points = [Vector((along, radius, 0.0)) for along, radius in CRANK.knob]
		headings = (Vector((0.2, 1.0, 0.0)), Vector((0.2, -1.0, 0.0)))
		stations = self.geometry.sweeps.line(points, headings=headings, spacing=CRANK.knob_spacing)
		first, last = CRANK.knob[0], CRANK.knob[-1]
		profile = [PathPoint(first[0], 0.0, -1.0, 0.0), PathPoint(first[0], first[1], -1.0, 0.0)]
		profile += [
			PathPoint(station.point.x, station.point.y, -station.heading.y, station.heading.x) for station in stations
		]
		profile += [PathPoint(last[0], last[1], 1.0, 0.0), PathPoint(last[0], 0.0, 1.0, 0.0)]
		return profile
