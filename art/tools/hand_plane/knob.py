"""The turned front handle and its dark nut."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.splines import Spline
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import KNOB


class Knob:
	"""Turned about the upright axis through its foot."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		# u is the axis of the lathe.
		axis = Frame(
			Vector((KNOB.x, 0.0, KNOB.foot)),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 1.0, 0.0)),
		)
		profile = [*self._foot(), *self._pear(), *self._recess()]
		self.geometry.add("knob", self.geometry.lathes.build(axis, profile), Finish.TURNED_BLACK)
		head = self.geometry.paths.domed(
			end=KNOB.nut_top, radius=KNOB.nut_radius, edge=KNOB.nut_edge, dome=KNOB.nut_dome
		)
		nut = [PathPoint(KNOB.recess[0], KNOB.nut_radius, 0.0, 1.0), *head]
		self.geometry.add("knob-nut", self.geometry.lathes.build(axis, nut), Finish.TURNED_BLACK)

	def _foot(self) -> list[PathPoint]:
		"""The underside and the upright edge, as (height, radius)."""
		return self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0.0),
				(0.0, KNOB.foot_radius, KNOB.foot_edge),
				(KNOB.foot_height, KNOB.foot_radius, 0.0),
			],
			closed=False,
		)

	def _pear(self) -> list[PathPoint]:
		"""One curve from the foot through the neck to the lip round the nut."""
		places = [0.0]
		for before, after in zip(KNOB.pear, KNOB.pear[1:]):
			places.append(places[-1] + float(np.hypot(after[0] - before[0], after[1] - before[1])))
		spline = Spline(tuple((place, *station) for place, station in zip(places, KNOB.pear)), level=False)
		sampled = np.linspace(0.0, places[-1], KNOB.pear_steps + 1)
		height, radius = spline.at(sampled)
		rise, spread = np.gradient(height), np.gradient(radius)
		length = np.hypot(rise, spread)
		return [
			PathPoint(float(h), float(r), float(-out / step), float(up / step))
			for h, r, up, out, step in zip(height, radius, rise, spread, length)
		]

	def _recess(self) -> list[PathPoint]:
		"""The lip, the wall and the floor of the hole for the nut."""
		lip_height, lip_radius = KNOB.pear[-1]
		floor, radius = KNOB.recess
		return self.geometry.paths.rounded(
			[(lip_height, lip_radius, 0.0), (floor, radius, KNOB.lip), (floor, 0.0, 0.0)], closed=False
		)
