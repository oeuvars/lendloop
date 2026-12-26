"""Round holes with dark floors on the near flank of a solid."""

from __future__ import annotations

from math import cos, pi, sin

import numpy as np

from geometry import Geometry
from geometry.skins import Skin
from geometry.surface import Surface
from geometry.types import Field
from materials.types import Finish

from .constants import GRILLE
from .types import GrilleSpec


class Grille:
	"""Builds the floors and gives the fields that a moulding cuts the holes with, as it cuts its seams."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: GrilleSpec, *, skin: Skin) -> None:
		"""The floors, a step under the skin, one part named vent-floors."""
		reach = spec.radius + spec.floor_margin
		angles = [2 * pi * step / spec.segments for step in range(spec.segments)]
		turns = [(cos(angle), sin(angle)) for angle in angles]
		floors = Surface()
		for x, z in spec.centers:
			places = [(x + reach * across, z + reach * up) for across, up in turns]
			floors.merge(skin.draped((places, [list(range(spec.segments))]), lift=-spec.floor))
		self.geometry.add("vent-floors", floors, Finish.MATTE_BLACK)

	def holes(self, spec: GrilleSpec) -> Field:
		"""Positive outside every hole and at the level of a seam's rim on the rim of a hole."""

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			nearest = np.inf
			for center_x, center_z in spec.centers:
				nearest = np.minimum(nearest, np.hypot(x - center_x, z - center_z))
			# The wall of a seam stands half a gap inside its line, so the line is half a gap inside the hole.
			return np.where(y < 0, nearest - spec.radius + spec.gap / 2, GRILLE.far_side)

		return distance

	def bed(self, spec: GrilleSpec) -> Field:
		"""Negative behind the box round the holes, where no floor of a seam may lie."""
		across, up = zip(*spec.centers)
		reach = spec.radius + spec.bed_margin
		low_x, high_x = min(across) - reach, max(across) + reach
		low_z, high_z = min(up) - reach, max(up) + reach

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			beside = np.maximum(low_x - x, x - high_x)
			return np.maximum(np.maximum(beside, np.maximum(low_z - z, z - high_z)), y)

		return distance
