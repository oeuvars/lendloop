"""The spout with its collar at the body and the stay that holds it."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import RivetSpec
from geometry import Geometry
from geometry.types import PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import ROSE, SPOUT, STAY
from .grid import skin
from .shell import Shell


class Spout:
	"""A straight taper that leaves the body through a short collar which follows the curve of the wall."""

	def __init__(self, geometry: Geometry, fittings: Fittings, shell: Shell, axis: Axis) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._shell = shell
		self._axis = axis

	def build(self) -> None:
		self._tube()
		self._collar()
		self._stay()

	def _tube(self) -> None:
		axis = self._axis
		start, end = SPOUT.root, axis.length + ROSE.collar_span[0]
		slope = (SPOUT.thick - SPOUT.thin) / (axis.length - SPOUT.root)
		profile = [PathPoint(reach, axis.radius(reach), slope, 1.0) for reach in (0.0, start, end)]
		self.geometry.add("spout", self.geometry.lathes.build(axis.frame(0.0), profile), Finish.OFF_WHITE_PLASTIC)

	def _collar(self) -> None:
		radius = SPOUT.thick + SPOUT.collar_step
		edge = SPOUT.collar_edge
		inner = radius - SPOUT.collar_setback
		seam = [(inner, -SPOUT.collar_seam), (inner, SPOUT.collar_seam * 2)]
		self._sleeve("spout-seam", seam, Finish.MATTE_BLACK)
		profile = [(radius - edge / 2, SPOUT.collar_seam), (radius, SPOUT.collar_seam + edge / 2)]
		for step in range(7):
			angle = pi / 2 * step / 6
			profile.append((radius - edge * (1.0 - cos(angle)), SPOUT.collar_length - edge * (1.0 - sin(angle))))
		profile.append((SPOUT.collar_bore, SPOUT.collar_length))
		self._sleeve("spout-collar", profile, Finish.OFF_WHITE_PLASTIC)

	def _sleeve(self, name: str, profile: list[tuple[float, float]], finish: Finish) -> None:
		"""Rings round the axis, each point its distance out from where its own line leaves the wall.

		profile gives (radius, distance from the wall) pairs.
		"""
		turns = [2 * pi * step / SPOUT.collar_around for step in range(SPOUT.collar_around)]
		sides = [self._axis.up * cos(turn) + self._axis.side * sin(turn) for turn in turns]
		rings = [
			[self._axis.at(self._wall(side * radius) + distance) + side * radius for side in sides]
			for radius, distance in profile
		]
		surface = skin(rings, lambda point: point - self._axis.at((point - self._axis.at(0.0)).dot(self._axis.heading)))
		self.geometry.add(name, surface, finish)

	def _wall(self, offset: Vector) -> float:
		"""Distance along the axis at which a line beside it comes out of the body."""
		low, high = -3.0, 6.0
		for _ in range(36):
			middle = (low + high) / 2
			out = self._shell.outside(self._axis.at(middle) + offset)
			low, high = (low, middle) if out else (middle, high)
		return low

	def _stay(self) -> None:
		axis = self._axis
		reach = (STAY.height - SPOUT.start[2]) / axis.heading.z
		held = axis.at(reach)
		back = -self._shell.half(STAY.height)[0]
		line = [Vector((back + STAY.radius, 0.0, STAY.height)), held]
		rod = self.geometry.sweeps.round(self.geometry.bends.through(line), STAY.radius)
		self.geometry.add("stay-rod", rod, Finish.SATIN_STEEL)
		radius = axis.radius(reach) + STAY.band_wall
		half = STAY.band / 2
		band = self.geometry.paths.rounded(
			[
				(-half, axis.radius(reach) - STAY.band_wall, 0),
				(-half, radius, STAY.band_wall * 0.6),
				(half, radius, STAY.band_wall * 0.6),
				(half, axis.radius(reach) - STAY.band_wall, 0),
			],
			closed=False,
		)
		self.geometry.add("stay-band", self.geometry.lathes.build(axis.frame(reach), band), Finish.SATIN_STEEL)
		self._fittings.rivet(RivetSpec("stay-seat", (back, 0.0, STAY.height), (-1.0, 0.0, 0.0), STAY.rivet))
