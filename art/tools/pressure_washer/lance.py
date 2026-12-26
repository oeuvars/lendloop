"""The drawn steel tube from the joint of the head up to the pistol grip, and the knurled collar between them."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Station
from materials.types import Finish

from .constants import LANCE


class Lance:
	"""A straight tube with a collar where the gun takes it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, collar: Vector) -> None:
		foot = Vector(LANCE.foot)
		way = (collar - foot).normalized()
		length = (collar - foot).length
		stations = [Station(foot, way, 0.0), Station(collar, way, length)]
		self.geometry.add("lance-tube", self.geometry.sweeps.round(stations, LANCE.radius), Finish.DRAWN_STEEL)
		across = Vector((0.0, 1.0, 0.0))
		half = LANCE.collar_length / 2
		ring = self.geometry.lathes.knurl(
			Frame(collar, way, across, way.cross(across)),
			span=(-half, half),
			radius=LANCE.collar,
			inner=LANCE.radius,
			teeth=LANCE.teeth,
			depth=LANCE.tooth,
		)
		self.geometry.add("lance-collar", ring, Finish.DRAWN_STEEL)
