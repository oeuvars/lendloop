"""The black ribbed drum that joins the floor head and the upright."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Field, Frame
from materials.types import Finish

from .constants import JOINT


class Joint:
	"""Turns the drum with its ribs about a line along Y."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		half, radius, rib = JOINT.half_length, JOINT.radius, JOINT.rib_radius
		crown, foot = JOINT.rib_edges
		corners: list[Corner] = [(-half, 0.0, 0), (-half, radius, JOINT.end_edge)]
		for middle in JOINT.ribs:
			low, high = middle - JOINT.rib_width / 2, middle + JOINT.rib_width / 2
			corners += [(low, radius, foot), (low, rib, crown), (high, rib, crown), (high, radius, foot)]
		corners += [(half, radius, JOINT.end_edge), (half, 0.0, 0)]
		x, z = JOINT.axis
		frame = Frame(Vector((x, 0.0, z)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)))
		surface = self.geometry.lathes.build(frame, self.geometry.paths.rounded(corners, closed=False))
		self.geometry.add("joint", surface, Finish.MATTE_BLACK)

	def seat(self) -> Field:
		"""Negative where head and upright make room for the drum."""
		(x_axis, z_axis), (gap, edge) = JOINT.axis, JOINT.seat
		shared = self.geometry.fields.shared

		def room(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			across = np.hypot(x - x_axis, z - z_axis) - JOINT.rib_radius - gap
			return shared(across, np.abs(y) - JOINT.half_length - gap, edge)

		return room
