"""Camera placement."""

from __future__ import annotations

from math import cos, radians, sin

import bpy
import numpy as np
from mathutils import Matrix, Vector

from shared_types import Fit, Shot

from .constants import CAMERA


class Viewfinder:
	"""Creates the camera and solves where it has to stand."""

	def aim(self, shot: Shot, points: np.ndarray, pivot: Vector) -> Vector:
		"""Places the camera for a shot and returns the point it frames.

		points are the model vertices in their first pose and pivot is the point
		the turn goes around.
		"""
		right, up, back = self._basis(shot)
		data = bpy.data.cameras.new("camera")
		data.lens = shot.focal_mm
		data.sensor_width = CAMERA.sensor_mm
		data.clip_end = CAMERA.clip_end

		if isinstance(shot.framing, Fit):
			target, distance = self._fit(shot, points, pivot, (right, up, back))
		else:
			target = Vector(shot.framing.target)
			distance = shot.framing.width * shot.focal_mm / CAMERA.sensor_mm
		position = target + back * distance

		if not isinstance(shot.framing, Fit) and shot.framing.aperture > 0:
			data.dof.use_dof = True
			data.dof.focus_distance = (position - Vector(shot.framing.focus)).dot(back)
			# Cycles reads the aperture as focal length over f-number, in thousandths of a scene unit.
			data.dof.aperture_fstop = shot.focal_mm / (1000.0 * shot.framing.aperture)

		camera = bpy.data.objects.new("camera", data)
		bpy.context.scene.collection.objects.link(camera)
		camera.matrix_world = Matrix(
			(
				(right.x, up.x, back.x, position.x),
				(right.y, up.y, back.y, position.y),
				(right.z, up.z, back.z, position.z),
				(0.0, 0.0, 0.0, 1.0),
			)
		)
		bpy.context.scene.camera = camera
		return target

	def _basis(self, shot: Shot) -> tuple[Vector, Vector, Vector]:
		azimuth = radians(shot.azimuth_deg)
		elevation = radians(shot.elevation_deg)
		roll = radians(shot.roll_deg)
		back = Vector((-sin(azimuth) * cos(elevation), -cos(azimuth) * cos(elevation), sin(elevation)))
		level_right = Vector((cos(azimuth), -sin(azimuth), 0.0))
		level_up = back.cross(level_right)
		right = level_right * cos(roll) + level_up * sin(roll)
		up = level_up * cos(roll) - level_right * sin(roll)
		return right, up, back

	def _fit(
		self,
		shot: Shot,
		points: np.ndarray,
		pivot: Vector,
		basis: tuple[Vector, Vector, Vector],
	) -> tuple[Vector, float]:
		"""The closest camera that holds every pose of the sweep inside the margin."""
		fit = shot.framing
		# The sensor spans the longer edge, so the shorter one sees proportionally less.
		edges = np.array(shot.resolution, dtype=np.float64)
		half = CAMERA.sensor_mm / (2.0 * shot.focal_mm) * (1.0 - 2.0 * fit.margin) * edges / edges.max()
		relative = points - np.array(pivot)
		axes = np.array([tuple(axis) for axis in basis])
		low = np.full(2, np.inf)
		high = np.full(2, -np.inf)
		first = np.zeros(2)
		for step in range(fit.steps):
			angle = radians(fit.sweep_deg * step / max(fit.steps - 1, 1))
			turn = np.array(Matrix.Rotation(angle, 3, "Z"))
			local = relative @ turn.T @ axes.T
			across, depth = local[:, :2], local[:, 2:]
			upper = (across + half * depth).max(axis=0)
			lower = (across - half * depth).min(axis=0)
			if step == 0:
				first = (upper + lower) / 2.0
			high = np.maximum(high, upper)
			low = np.minimum(low, lower)
		distance = float(((high - low) / (2.0 * half)).max())
		shift = (high + low) / 2.0
		if fit.center_first_pose:
			# Any shift in this range keeps every pose inside the margin.
			shift = np.clip(first, high - half * distance, low + half * distance)
		target = pivot + basis[0] * float(shift[0]) + basis[1] * float(shift[1])
		return target, distance
