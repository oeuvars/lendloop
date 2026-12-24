"""Chassis band, thumb grip, cover plates, screws and front lettering."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame, Pocket
from materials.types import Finish

from .constants import CASE


class Case:
	"""A black band with an aluminium plate seated on each flank."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# Extrudes a side silhouette (x, z) across the thickness.
		self._side = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))

	def build(self, *, front_recesses: list[Pocket]) -> None:
		"""front_recesses are cut into the front plate for the dial and the lock."""
		self._chassis()
		self._thumb_grip()
		self._front_plate(front_recesses)
		self._back_plate()
		self._screws()
		self._labels()

	def _chassis(self) -> None:
		paths = self.geometry.paths
		half = CASE.chassis_half_depth
		seat = Pocket(
			paths.rounded(self._offset(CASE.plate_outline, CASE.seam)),
			depth=half - CASE.plate_back + 0.02,
			lip=0.05,
		)
		self.geometry.add(
			"chassis",
			self.geometry.slabs.build(
				self._side,
				paths.rounded(list(CASE.outline)),
				span=(-half, half),
				bevel=CASE.chassis_bevel,
				start_pockets=[seat],
				end_pockets=[seat],
			),
			Finish.SATIN_BLACK_METAL,
		)

	def _thumb_grip(self) -> None:
		"""Ridges across the flat end of the band, above the mouth."""
		left = CASE.outline[0][0]
		face = Frame(Vector((left, 0, CASE.grip_z)), Vector((0, 0, 1)), Vector((0, 1, 0)), Vector((-1, 0, 0)))
		self.geometry.add(
			"thumb-grip",
			self.geometry.hardware.ribs(
				face,
				count=CASE.grip_count,
				pitch=CASE.grip_pitch,
				width=0.1,
				length=CASE.grip_length,
				height=0.06,
			),
			Finish.SATIN_BLACK_METAL,
		)

	def _front_plate(self, recesses: list[Pocket]) -> None:
		seats = [
			Pocket(self.geometry.paths.circle((x, z), CASE.screw_radius + 0.04), depth=0.3, lip=0.03)
			for x, z, _ in CASE.screws
		]
		plate = self.geometry.add(
			"front-plate",
			self.geometry.slabs.build(
				self._side,
				self.geometry.paths.rounded(list(CASE.plate_outline)),
				span=(-CASE.plate_face, -CASE.plate_back),
				bevel=(CASE.plate_bevel, 0.02),
				start_pockets=seats + recesses,
			),
			Finish.PILLOWED_ALUMINIUM,
		)
		# Everything that curves away from the face takes the brighter finish.
		plate.data.materials.append(self.geometry.materials.finish(Finish.ROLLED_ALUMINIUM))
		for polygon in plate.data.polygons:
			if -0.99 < polygon.normal.y < -0.2:
				polygon.material_index = 1

	def _back_plate(self) -> None:
		self.geometry.add(
			"back-plate",
			self.geometry.slabs.build(
				self._side,
				self.geometry.paths.rounded(list(CASE.plate_outline)),
				span=(CASE.plate_back, CASE.plate_face),
				bevel=(0.02, CASE.plate_bevel),
			),
			Finish.BRUSHED_ALUMINIUM,
		)

	def _screws(self) -> None:
		for index, (x, z, angle) in enumerate(CASE.screws):
			self.geometry.add(
				f"screw-{index}",
				self.geometry.hardware.screw(
					self._face(x, z), radius=CASE.screw_radius, angle=angle, sink=0.05
				),
				Finish.SATIN_METAL,
			)

	def _labels(self) -> None:
		for text, x, z, cap_height in CASE.labels:
			self.geometry.add(
				f"label-{text}",
				self.geometry.lettering.flat(text, frame=self._face(x, z), cap_height=cap_height),
				Finish.BLACK_PRINT,
			)

	def _face(self, x: float, z: float) -> Frame:
		"""A frame on the front plate: u reads rightward and v is up."""
		return Frame(Vector((x, -CASE.plate_face, z)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))

	def _offset(self, outline: tuple, distance: float) -> list[Corner]:
		"""Grows a rectangle listed from the bottom left, counterclockwise."""
		directions = ((-1, -1), (1, -1), (1, 1), (-1, 1))
		return [
			(x + across * distance, z + up * distance, radius + distance)
			for (x, z, radius), (across, up) in zip(outline, directions)
		]
