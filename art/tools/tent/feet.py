"""The black feet at the four corners with their steel eyelets."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .arc import PoleArc
from .constants import CORNERS, FOOT


class Feet:
	"""A pole stands in each foot, and beside it lies the eyelet that a peg goes through."""

	def __init__(self, geometry: Geometry, arc: PoleArc) -> None:
		self.geometry = geometry
		self._arc = arc

	def build(self) -> None:
		for name, corner in CORNERS.items():
			self._foot(f"foot-{name}", Vector((*corner, 0.0)).normalized())

	def _foot(self, name: str, out: Vector) -> None:
		middle = out * self._arc.pole(0.0)[0]
		up = Vector((0.0, 0.0, 1.0))
		profile = self.geometry.paths.rounded(
			[
				(0.0, 0.0, 0),
				(0.0, FOOT.radius, FOOT.edge / 2),
				(FOOT.height, FOOT.radius, FOOT.edge),
				(FOOT.height, 0.0, 0),
			],
			closed=False,
		)
		frame = Frame(middle, up, out, up.cross(out))
		self.geometry.add(f"{name}-base", self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
		centre = middle + out * (FOOT.radius + FOOT.eyelet - FOOT.wire) + Vector((0.0, 0.0, FOOT.wire))
		side = up.cross(out)
		ring = [
			centre + (out * cos(turn) + side * sin(turn)) * FOOT.eyelet
			for turn in (2 * pi * step / FOOT.segments for step in range(FOOT.segments))
		]
		wire = self.geometry.sweeps.round(self.geometry.bends.through(ring, closed=True), FOOT.wire)
		self.geometry.add(f"{name}-eyelet", wire, Finish.SATIN_STEEL)
