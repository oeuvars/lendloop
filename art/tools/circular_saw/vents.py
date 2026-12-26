"""The dot grille of the motor: where its holes are cut and the dark floors in them."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Field, Frame
from materials.types import Finish

from .constants import DRUM, SEAM, VENTS


class Vents:
	"""Holes in rows round the drum. The moulding cuts them, as it cuts its seams."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		"""The floors, which lie just over the core of the moulding."""
		floors = Surface()
		center_x, center_z = DRUM.center
		reach = DRUM.radius - VENTS.floor
		for degrees in VENTS.rows_deg:
			angle = radians(degrees)
			outward = Vector((cos(angle), 0.0, sin(angle)))
			across = Vector((0.0, 1.0, 0.0))
			for column in VENTS.columns:
				middle = Vector((center_x, column, center_z)) + outward * reach
				frame = Frame(middle, across, outward.cross(across), outward)
				floors.merge(
					self.geometry.lettering.dot(
						frame=frame, radius=VENTS.radius + VENTS.floor_margin, segments=VENTS.segments
					)
				)
		self.geometry.add("vent-floors", floors, Finish.MATTE_BLACK)

	def outside(self) -> Field:
		"""Positive outside every hole and at the level of a seam's rim on the rim of a hole."""
		center_x, center_z = DRUM.center
		angles = np.radians(VENTS.rows_deg)

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			radial = np.abs(np.hypot(x - center_x, z - center_z) - DRUM.radius) - VENTS.reach
			angle = np.arctan2(z - center_z, x - center_x)
			nearest = np.inf
			for row in angles:
				for column in VENTS.columns:
					away = np.hypot(DRUM.radius * (angle - row), y - column)
					nearest = np.minimum(nearest, away)
			# The wall of a seam stands half a gap inside its line, so the line is half a gap inside the hole.
			return np.maximum(nearest - VENTS.radius + SEAM.gap / 2, radial)

		return distance
