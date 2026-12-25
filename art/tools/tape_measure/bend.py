"""Bends a flat part onto the shoulder of the case."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry.slicing import Slicer
from geometry.surface import Surface

from .constants import BEND, CASE, LOCK


class Bend:
	"""Takes a closed part built flat and wraps it round the axis of the shoulder.

	In the flat part x runs up the shoulder from the middle of the lock, y runs
	across the depth of the case and z leaves the surface of the case.
	"""

	def __init__(self, slicer: Slicer) -> None:
		self.slicer = slicer

	def shaped(self, flat: Surface) -> Surface:
		# Narrow strips up the shoulder, so that the part can follow its curve.
		points, faces = self.slicer.cut(flat.vertices, flat.faces, step=BEND.step)
		x = -CASE.width / 2 + CASE.shoulder
		z = CASE.height - CASE.shoulder
		surface = Surface(crease_deg=BEND.crease_deg)
		for along, across, out in points:
			angle = radians(LOCK.angle_deg) - along / CASE.shoulder
			reach = CASE.shoulder + out
			surface.vertex(Vector((x + reach * cos(angle), across, z + reach * sin(angle))))
		for face in faces:
			surface.face(face)
		return surface
