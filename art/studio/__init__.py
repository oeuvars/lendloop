"""Product photography studio: lights, camera and render settings."""

from __future__ import annotations

import os
import time
from math import radians
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

from constants import RENDER
from shared_types import Quality, Shot

from .engine import Engine
from .rig import Rig
from .viewfinder import Viewfinder


class Studio:
	"""Sets a model up for one shot and renders its frames.

	Call start before creating any data, then stage once the model exists.
	"""

	def __init__(self, *, quality: Quality, view: tuple[str, str]) -> None:
		self.quality = quality
		self.view = view
		self._engine = Engine()
		self._viewfinder = Viewfinder()
		self._rig = Rig()
		self._shot: Shot | None = None
		self._root: bpy.types.Object | None = None
		self._pivot = Vector((0.0, 0.0, 0.0))

	def start(self, device: str = RENDER.default_device) -> str:
		return self._engine.start(device)

	def stage(self, shot: Shot, *, root: bpy.types.Object, parts: list[bpy.types.Object]) -> None:
		self._shot = shot
		self._root = root
		points = self._vertices(parts)
		self._pivot = Vector(((points.min(axis=0) + points.max(axis=0)) / 2.0).tolist())
		self._engine.configure(shot, self.quality, self.view)
		target = self._viewfinder.aim(shot, points, self._pivot)
		rig_azimuth = shot.azimuth_deg if shot.rig_azimuth_deg is None else shot.rig_azimuth_deg
		self._rig.light(
			target,
			preset=shot.rig,
			azimuth_deg=rig_azimuth,
			gains=shot.panel_gains,
			links=shot.panel_links,
			parts=parts,
		)

	def turn(self, frame: int) -> None:
		"""Turns the model about the vertical axis through its middle."""
		angle = radians(self._shot.turn_sweep_deg * frame / max(self._shot.frame_count - 1, 1))
		turned = Matrix.Rotation(angle, 4, "Z")
		self._root.matrix_basis = Matrix.Translation(self._pivot) @ turned @ Matrix.Translation(-self._pivot)

	def capture(self, path: Path) -> float:
		"""Renders the current pose and returns the seconds taken."""
		partial = path.with_name(f"{path.stem}.part.png")
		bpy.context.scene.render.filepath = str(partial)
		started = time.monotonic()
		bpy.ops.render.render(write_still=True)
		# A file only takes its final name once complete, so a resumed run never keeps half a frame.
		os.replace(partial, path)
		return time.monotonic() - started

	def _vertices(self, parts: list[bpy.types.Object]) -> np.ndarray:
		collected = []
		for part in parts:
			coordinates = np.empty(len(part.data.vertices) * 3, dtype=np.float32)
			part.data.vertices.foreach_get("co", coordinates)
			collected.append(coordinates.reshape(-1, 3))
		return np.concatenate(collected).astype(np.float64)
