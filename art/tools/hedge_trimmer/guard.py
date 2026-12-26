"""The black hand guard: a shield across the housing with a rolled rim and two stiffening ribs."""

from __future__ import annotations

from collections.abc import Callable
from math import sqrt

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Corner, Field, Frame, Station
from materials.types import Finish

from .constants import GUARD, MOTOR


class Guard:
	"""Cuts the shield so that the housing passes through it with a fine gap, and beads its edge."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, motor: Field) -> None:
		self._shield(motor)
		self._rim()
		self._ribs()

	def _add(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.TURNED_BLACK)
		# Mirrored in the blade it would be a dark patch.
		part.visible_glossy = False

	def _opening(self, motor: Field) -> list[Corner]:
		"""The corners of the opening, from the foot on the far side to the foot on the camera's side."""
		x = sum(GUARD.span) / 2
		foot = min(z for _, z, _ in GUARD.outline)
		# The top of the housing and its flank where the shield stands, both sought from a point inside it.
		highest = max(z for _, z, _ in MOTOR.outline) + GUARD.rim
		top = self._skin(lambda z: motor(np.array(x), np.array(0.0), z), foot, highest) + GUARD.clearance
		side = self._skin(lambda y: motor(np.array(x), y, np.array(foot)), 0.0, MOTOR.half + GUARD.rim)
		half = max(MOTOR.front_half, side) + GUARD.clearance
		return [
			(half, foot, GUARD.notch_round),
			(half, top, MOTOR.edge),
			(-half, top, MOTOR.edge),
			(-half, foot, GUARD.notch_round),
		]

	def _skin(self, field: Callable[[np.ndarray], np.ndarray], inside: float, outside: float) -> float:
		"""Where the field crosses zero between a value inside the solid and one outside it."""
		for _step in range(GUARD.halvings):
			middle = (inside + outside) / 2
			if float(field(np.array(middle))) < 0:
				inside = middle
			else:
				outside = middle
		return inside

	def _shield(self, motor: Field) -> None:
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0))
		)
		outline = self.geometry.paths.rounded([*GUARD.outline, *self._opening(motor)])
		self._add("guard", self.geometry.slabs.build(frame, outline, span=GUARD.span, bevel=GUARD.edge))

	def _swept(self, points: list[Vector], radius: float, fade: float, *, into: Vector | None = None) -> Surface:
		"""A round bead along the points whose ends are rounded off, drawn back `into` the sheet as it thins."""
		reaches = [0.0]
		for start, end in zip(points, points[1:]):
			reaches.append(reaches[-1] + (end - start).length)
		length = reaches[-1]

		def rounded(reach: float) -> float:
			share = min(max(min(reach, length - reach) / fade, 0.0), 1.0)
			return radius * max(sqrt(1.0 - (1.0 - share) ** 2), GUARD.end_tip)

		if into is not None:
			points = [point + into * (radius - rounded(reach)) for point, reach in zip(points, reaches)]
		stations = []
		for index, (point, reach) in enumerate(zip(points, reaches)):
			heading = points[min(index + 1, len(points) - 1)] - points[max(index - 1, 0)]
			stations.append(Station(point, heading.normalized(), reach))
		return self.geometry.sweeps.round(stations, rounded)

	def _divided(self, points: list[Vector]) -> list[Vector]:
		"""The same line with a point at least every quarter of a rounded end."""
		result = [points[0]]
		for start, end in zip(points, points[1:]):
			steps = max(1, round((end - start).length / (GUARD.rib_end / 8)))
			result += [start.lerp(end, step / steps) for step in range(1, steps + 1)]
		return result

	def _rim(self) -> None:
		x = sum(GUARD.span) / 2
		(first_y, foot, _), (last_y, _, _) = GUARD.outline[0], GUARD.outline[-1]
		# Round both lower corners and a little way along the underside, where it thins away into the sheet.
		corners = [(first_y + GUARD.rim_run, foot, 0.0), *GUARD.outline, (last_y - GUARD.rim_run, foot, 0.0)]
		path = self.geometry.paths.rounded(corners, closed=False)
		points = [Vector((x, point.x, point.y)) for point in path]
		upward = Vector((0.0, 0.0, 1.0))
		self._add("guard-rim", self._swept(self._divided(points), GUARD.rim, GUARD.rim_end, into=upward))

	def _ribs(self) -> None:
		face = GUARD.span[0]
		for index, ((low_y, low_z), (high_y, high_z)) in enumerate(GUARD.ribs):
			points = [Vector((face, low_y, low_z)), Vector((face, high_y, high_z))]
			self._add(f"guard-rib-{index}", self._swept(self._divided(points), GUARD.rib, GUARD.rib_end))
