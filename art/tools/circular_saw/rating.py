"""The speed, printed on the flank of the foot."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Field
from materials.types import Finish

from .constants import RATING


class Rating:
	"""Lays the letters on the skin of the moulding, seen straight from the side."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, skin: Field) -> None:
		letters = self.geometry.lettering.filled(RATING.text, cap_height=RATING.cap_height, align="center")
		points, faces = self.geometry.sheets.sliced(letters, step=RATING.step)
		middle_x, middle_z = RATING.place
		x = np.array([middle_x + u for u, _ in points])
		z = np.array([middle_z + v for _, v in points])
		outside, inside = (np.full(len(points), edge) for edge in RATING.search)
		for _step in range(RATING.bisections):
			middle = (outside + inside) / 2
			out = skin(x, middle, z) > 0
			outside = np.where(out, middle, outside)
			inside = np.where(out, inside, middle)
		probe = RATING.probe
		gradient = np.stack(
			[
				skin(x + probe, outside, z) - skin(x - probe, outside, z),
				skin(x, outside + probe, z) - skin(x, outside - probe, z),
				skin(x, outside, z + probe) - skin(x, outside, z - probe),
			],
			axis=1,
		)
		normals = gradient / np.linalg.norm(gradient, axis=1)[:, None]
		surface = Surface()
		for position, normal in zip(np.stack([x, outside, z], axis=1), normals):
			lifted = Vector(position) + Vector(normal) * TESSELLATION.print_lift
			surface.vertex(lifted, Vector(normal))
		for face in faces:
			surface.face(list(face))
		self.geometry.add("rating", surface, Finish.DARK_PRINT)
