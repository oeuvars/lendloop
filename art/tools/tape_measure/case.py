"""The two halves of the case, the part line between them and the printed length."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket
from materials.types import Finish

from .constants import CASE, CASE_SHADE, DISC


class Case:
	"""A plain box seen from the front, split round the middle of its depth."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, *, front_recesses: list[Pocket]) -> None:
		"""front_recesses are cut into the front face."""
		self._half("case-front", toward=-1.0, recesses=front_recesses)
		self._half("case-back", toward=1.0, recesses=[])
		self._core()
		self._label()

	def _side(self, toward: float) -> Frame:
		"""Extrudes the front silhouette (x, z) toward the front or the back."""
		return Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, toward, 0)))

	def _outline(self, inset: float = 0.0) -> list[PathPoint]:
		heel, shoulder = CASE.heel - inset, CASE.shoulder - inset
		return self.geometry.paths.box(
			CASE.center,
			(CASE.width - 2 * inset, CASE.height - 2 * inset),
			(heel, heel, shoulder, shoulder),
		)

	def _half(self, name: str, *, toward: float, recesses: list[Pocket]) -> None:
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				self._side(toward),
				self._outline(),
				span=(CASE.gap / 2, CASE.depth / 2),
				bevel=(CASE.groove_edge, CASE.rim),
				end_pockets=recesses,
			),
			Finish.OFF_WHITE_PLASTIC,
			falloff=CASE_SHADE,
		)

	def _core(self) -> None:
		"""The floor of the part line."""
		self.geometry.add(
			"case-core",
			self.geometry.slabs.build(
				self._side(1.0),
				self._outline(CASE.groove_depth),
				span=(-CASE.gap, CASE.gap),
				bevel=CASE.floor_edge,
			),
			Finish.OFF_WHITE_PLASTIC,
			falloff=CASE_SHADE,
		)

	def _label(self) -> None:
		frame = Frame(
			Vector((-DISC.radius, -CASE.depth / 2, CASE.label_z)),
			Vector((1, 0, 0)),
			Vector((0, 0, 1)),
			Vector((0, -1, 0)),
		)
		self.geometry.add(
			"label-length",
			self.geometry.lettering.flat(CASE.label, frame=frame, cap_height=CASE.label_height, align="left"),
			Finish.DARK_PRINT,
		)
