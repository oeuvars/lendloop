"""The black clips that hold the ridges of the cloth to the poles."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .arc import PoleArc
from .constants import CLIP, CORNERS, POLES


class Clips:
	"""On each leg of a pole, evenly spaced, a collar round the pole and a tongue down to the cloth."""

	def __init__(self, geometry: Geometry, arc: PoleArc) -> None:
		self.geometry = geometry
		self._arc = arc

	def build(self) -> None:
		for name, corner in CORNERS.items():
			out = Vector((*corner, 0.0)).normalized()
			for index, tau in enumerate(self._spaced()):
				self._clip(f"clip-{name}-{index}", out, tau)

	def _spaced(self) -> list[float]:
		"""Places at even lengths along one leg of a pole."""
		taus = [step / CLIP.samples for step in range(CLIP.samples + 1)]
		points = [Vector((*self._arc.pole(tau), 0.0)) for tau in taus]
		lengths = [0.0]
		for before, after in zip(points, points[1:]):
			lengths.append(lengths[-1] + (after - before).length)
		measured = list(zip(taus, lengths))
		return [next(tau for tau, length in measured if length >= share * lengths[-1]) for share in CLIP.shares]

	def _clip(self, name: str, out: Vector, tau: float) -> None:
		reach, height = self._arc.pole(tau)
		ahead, above = self._arc.pole(tau + 1.0 / CLIP.samples)
		middle = out * reach + Vector((0.0, 0.0, height))
		heading = (out * (ahead - reach) + Vector((0.0, 0.0, above - height))).normalized()
		cloth_reach, cloth_height = self._arc.cloth(tau)
		inward = out * cloth_reach + Vector((0.0, 0.0, cloth_height)) - middle
		inward = (inward - heading * inward.dot(heading)).normalized()
		half = CLIP.length / 2
		collar = self.geometry.paths.rounded(
			[
				(-half, 0.0, 0),
				(-half, POLES.radius + CLIP.wall, CLIP.edge),
				(half, POLES.radius + CLIP.wall, CLIP.edge),
				(half, 0.0, 0),
			],
			closed=False,
		)
		frame = Frame(middle, heading, inward, heading.cross(inward))
		self.geometry.add(f"{name}-collar", self.geometry.lathes.build(frame, collar), Finish.MATTE_BLACK)
		tongue = self.geometry.paths.box(
			(0.0, CLIP.tongue_reach / 2), (CLIP.tongue_length, CLIP.tongue_reach), CLIP.edge
		)
		thick = CLIP.tongue_thickness / 2
		self.geometry.add(
			f"{name}-tongue",
			self.geometry.slabs.build(frame, tongue, span=(-thick, thick), bevel=CLIP.edge / 2),
			Finish.MATTE_BLACK,
		)
