"""The pan support: four rods that rise from a ring over the rim of the pan and run in, with three notches in each."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.types import Field, PlanarField
from materials.types import Finish

from .constants import BODY, PAN, SUPPORT


class Support:
	"""One mesh from a signed distance, so that the welds are soft and the rod ends round."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		middle = Vector((PAN.center_x, 0.0, BODY.top))
		reach = max(SUPPORT.ring_reach, SUPPORT.knee[0]) + SUPPORT.rod + SUPPORT.cell
		bounds = (
			(middle.x - reach, -reach, BODY.top + self._ring_height - SUPPORT.rod - SUPPORT.cell),
			(middle.x + reach, reach, BODY.top + SUPPORT.height + SUPPORT.rod + SUPPORT.cell),
		)
		surface = self.geometry.solids.mesh(self._field(), bounds, cell=SUPPORT.cell)
		self.geometry.add("support", surface, Finish.TURNED_BLACK)

	@property
	def _ring_height(self) -> float:
		"""Height of the middle of the ring's rod over the top, lying on the floor of the pan."""
		return PAN.floor_at(SUPPORT.ring_reach) + SUPPORT.ring_rod

	def _field(self) -> Field:
		fields = self.geometry.fields
		side = self._side()
		angles = [radians(SUPPORT.first_angle_deg) + quarter * pi / 2 for quarter in range(4)]
		notch_height = SUPPORT.height + SUPPORT.rod + SUPPORT.notch_radius - SUPPORT.notch_depth

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			across, along, up = x - PAN.center_x, y, z - BODY.top
			solid = np.hypot(np.hypot(across, along) - SUPPORT.ring_reach, up - self._ring_height) - SUPPORT.ring_rod
			for angle in angles:
				out = across * cos(angle) + along * sin(angle)
				beside = along * cos(angle) - across * sin(angle)
				arm = np.hypot(side(out, up), beside) - SUPPORT.rod
				for reach in SUPPORT.notches:
					file = np.maximum(
						np.hypot(out - reach, up - notch_height) - SUPPORT.notch_radius,
						np.abs(beside) - SUPPORT.rod * 2,
					)
					arm = fields.cut(arm, file, SUPPORT.notch_edge)
				solid = fields.joined(solid, arm, SUPPORT.weld)
			return solid

		return distance

	def _side(self) -> PlanarField:
		"""Distance to the middle line of an arm in its own upright plane, as (reach, height)."""
		stations = self.geometry.bends.line(
			[
				(Vector((SUPPORT.ring_reach, self._ring_height, 0.0)), 0.0),
				(Vector((*SUPPORT.knee, 0.0)), SUPPORT.knee_bend),
				(Vector((SUPPORT.bend_reach, SUPPORT.height, 0.0)), SUPPORT.bend),
				(Vector((SUPPORT.end_reach, SUPPORT.height, 0.0)), 0.0),
			],
			spacing=SUPPORT.spacing,
		)
		points = [(station.point.x, station.point.y) for station in stations]

		def distance(u: np.ndarray, v: np.ndarray) -> np.ndarray:
			u, v = np.broadcast_arrays(u, v)
			nearest = np.full(u.shape, np.inf)
			for (start_u, start_v), (end_u, end_v) in zip(points, points[1:]):
				run_u, run_v = end_u - start_u, end_v - start_v
				length = run_u**2 + run_v**2
				if length == 0:
					continue
				share = np.clip(((u - start_u) * run_u + (v - start_v) * run_v) / length, 0.0, 1.0)
				nearest = np.minimum(nearest, (u - start_u - share * run_u) ** 2 + (v - start_v - share * run_v) ** 2)
			return np.sqrt(nearest)

		return distance
