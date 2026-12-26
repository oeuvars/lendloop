"""Places on the near flank of a solid, for seats and for prints that lie on it."""

from __future__ import annotations

from math import cos, radians, tan

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from shared_types import Shot

from .constants import SKIN
from .surface import Surface
from .types import Bounds, Field, Frame, Sheet


class Skin:
	"""Looks along +Y at a solid between its bounds, from the side that the camera stands on.

	The solid has to reach over the plane Y zero at every place that is asked for.
	"""

	def __init__(self, field: Field, bounds: Bounds) -> None:
		self._field = field
		self._near = bounds[0][1]

	def seats(self, places: list[tuple[float, float]]) -> tuple[np.ndarray, np.ndarray]:
		"""The points of the near flank at (x, z) places, with their outward normals."""
		x, z = np.array(places, dtype=np.float64).T
		outside = np.full(x.shape, self._near)
		inside = np.zeros(x.shape)
		if np.any(self._field(x, inside, z) > 0):
			raise ValueError("A place has no flank behind it")
		for _halving in range(SKIN.halvings):
			middle = (outside + inside) / 2
			out = self._field(x, middle, z) > 0
			outside = np.where(out, middle, outside)
			inside = np.where(out, inside, middle)
		points = np.stack([x, inside, z], axis=1)
		return points, self._normals(points)

	def seat(self, place: tuple[float, float]) -> tuple[Vector, Vector]:
		"""One point of the flank and its normal."""
		points, normals = self.seats([place])
		return Vector(points[0]), Vector(normals[0])

	def frame(self, place: tuple[float, float]) -> Frame:
		"""A frame that sits square on the flank at an (x, z) place, u to the right, v up and w out."""
		origin, out = self.seat(place)
		right = Vector((1.0, 0.0, 0.0))
		right = (right - out * right.dot(out)).normalized()
		return Frame(origin, right, out.cross(right), out)

	def draped(self, sheet: Sheet, *, lift: float = SKIN.lift) -> Surface:
		"""A sheet given as (x, z) points, laid onto the flank lift over it, or under it where lift is negative."""
		places, faces = sheet
		points, normals = self.seats(places)
		surface = Surface()
		for point, normal in zip(points + normals * lift, normals):
			surface.vertex(Vector(point), Vector(normal))
		for face in faces:
			surface.face(face)
		return surface

	def upright(self, sheet: Sheet, *, place: tuple[float, float], shot: Shot) -> Surface:
		"""A sheet given round its own middle, laid at an (x, z) place so that it stands upright in a picture.

		Where the flank curves under or over, it runs away from the camera of the shot, which leans an upright
		stroke over and squashes it. Each point is moved along X and Z until it shows where it would on a flat face.
		"""
		points, faces = sheet
		across, up = np.array(points, dtype=np.float64).T
		middle_y = self.seats([place])[0][0, 1]
		azimuth, elevation = radians(shot.azimuth_deg), radians(shot.elevation_deg)
		# How far a step along Y shows along X and along Z, seen from this camera.
		lean, sink = tan(azimuth), cos(azimuth) * tan(elevation)
		x, z = place[0] + across, place[1] + up
		for _step in range(SKIN.settlings):
			y = self.seats(list(zip(x, z)))[0][:, 1]
			x = place[0] + across + lean * (y - middle_y)
			z = place[1] + up - sink * (y - middle_y)
		return self.draped((list(zip(x, z)), faces))

	def _normals(self, points: np.ndarray) -> np.ndarray:
		columns = []
		for axis in range(3):
			offset = np.zeros(3)
			offset[axis] = SKIN.probe
			columns.append(self._field(*(points + offset).T) - self._field(*(points - offset).T))
		gradient = np.stack(columns, axis=1)
		return gradient / np.linalg.norm(gradient, axis=1)[:, None]
