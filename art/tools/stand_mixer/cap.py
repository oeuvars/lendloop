"""The round cap over the hinge, which lies along the flank in a gap as wide as the seam."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.skins import Skin
from geometry.surface import Surface
from geometry.types import Field, SeamLip
from materials.types import Finish

from .constants import CAP


class Cap:
	"""It sits on the tilt seam, which runs into the gap round it from both sides."""

	def __init__(self, geometry: Geometry, skin: Skin) -> None:
		self.geometry = geometry
		self._skin = skin

	def build(self) -> None:
		rings = self._profile()
		face_rings, _, segments = CAP.rings
		turns = [(cos(2 * pi * step / segments), sin(2 * pi * step / segments)) for step in range(segments)]
		places = [
			(CAP.center[0] + radius * across, CAP.center[1] + radius * up)
			for radius, _, _, _ in rings
			for across, up in turns
		]
		points, normals = self._skin.seats(places)
		radial = np.tile(np.array([(across, 0.0, up) for across, up in turns]), (len(rings), 1))
		radial -= normals * (radial * normals).sum(axis=1)[:, None]
		radial /= np.linalg.norm(radial, axis=1)[:, None]
		surface = Surface()
		indices = []
		for number, (_, height, outward, rise) in enumerate(rings):
			start = number * segments
			ring = []
			for index in range(start, start + segments):
				position = points[index] + normals[index] * height
				normal = radial[index] * outward + normals[index] * rise
				ring.append(surface.vertex(Vector(position), Vector(normal)))
			indices.append(ring)
		for first, second in zip(indices, indices[1:]):
			surface.bridge(first, second)
		surface.face(indices[0])
		self.geometry.add("hinge-cap", surface, Finish.OFF_WHITE_PLASTIC)

	def outside(self, lip: SeamLip) -> Field:
		"""Positive outside the hole of the cap and at the level of a seam's rim on the rim of that hole."""
		radius = CAP.radius + CAP.gap

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			away = np.hypot(x - CAP.center[0], z - CAP.center[1])
			return np.where(y < 0, away - radius + lip.gap / 2, CAP.radius)

		return distance

	def bed(self) -> Field:
		"""Negative behind the cap and its gap."""
		radius = CAP.radius + CAP.gap + CAP.bed_margin

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.maximum(np.hypot(x - CAP.center[0], z - CAP.center[1]) - radius, y)

		return distance

	def _profile(self) -> list[tuple[float, float, float, float]]:
		"""Rings from near the middle out and down, as (radius, height over the skin, normal outward, normal up)."""
		face_rings, edge_rings, _ = CAP.rings
		flat = CAP.radius - CAP.edge
		rings = [(flat * step / face_rings, CAP.proud, 0.0, 1.0) for step in range(1, face_rings + 1)]
		for step in range(1, edge_rings + 1):
			angle = pi / 2 * step / edge_rings
			rings.append(
				(flat + CAP.edge * sin(angle), CAP.proud - CAP.edge * (1 - cos(angle)), sin(angle), cos(angle))
			)
		rings.append((CAP.radius, -CAP.root, 1.0, 0.0))
		return rings
