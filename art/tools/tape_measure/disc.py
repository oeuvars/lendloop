"""Round black face in the front of the case."""

from __future__ import annotations

from math import cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import CASE, DISC


class Disc:
	"""A flush disc with fine turned grooves round a plain matte middle, in a black gap."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def recess(self) -> Pocket:
		"""Cut the front of the case needs for the disc."""
		return Pocket(
			self.geometry.paths.circle(CASE.center, DISC.radius + DISC.groove, segments=DISC.segments),
			depth=DISC.seat_depth,
			lip=DISC.seat_edge,
		)

	def build(self) -> None:
		x, z = CASE.center
		# The axis points out of the front face, so lathe x is the height above it.
		axis = Frame(Vector((x, -CASE.depth / 2, z)), Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)))
		self.geometry.add("face-disc", self.geometry.lathes.build(axis, self._profile()), Finish.TURNED_BLACK)
		# The plain middle is apart so that the matte finish can lay its gradient across it alone.
		middle = self.geometry.paths.rounded([(0.0, DISC.plain_radius, 0), (0.0, 0.0, 0)], closed=False)
		self.geometry.add("face-middle", self.geometry.lathes.build(axis, middle), Finish.MATTE_BLACK)
		# A black floor under the lip of the seat, so the gap reads the same all the way round.
		outer = DISC.radius + DISC.groove + DISC.seat_edge / 2
		floor = self.geometry.paths.rounded(
			[(-DISC.seat_edge, outer, 0), (-DISC.seat_edge, DISC.radius - DISC.edge, 0)],
			closed=False,
		)
		self.geometry.add("face-gap", self.geometry.lathes.build(axis, floor), Finish.MATTE_BLACK)

	def _profile(self) -> list[PathPoint]:
		"""From the wall of the rim across the turned ring to the plain middle."""
		start = DISC.radius - DISC.edge - DISC.land
		profile = self.geometry.paths.rounded(
			[(-DISC.seat_depth, DISC.radius, 0), (0.0, DISC.radius, DISC.edge), (0.0, start, 0)],
			closed=False,
		)
		count = round((start - DISC.plain_radius) / DISC.turn_pitch)
		pitch = (start - DISC.plain_radius) / count
		for index in range(1, count * DISC.turn_samples + 1):
			travelled = index * pitch / DISC.turn_samples
			phase = 2 * pi * travelled / pitch
			height = -DISC.turn_depth / 2 * (1 - cos(phase))
			# Derivative of the height with respect to the radius.
			gradient = DISC.turn_depth / 2 * (2 * pi / pitch) * sin(phase)
			length = (1 + gradient * gradient) ** 0.5
			profile.append(PathPoint(height, start - travelled, 1 / length, -gradient / length))
		return profile
