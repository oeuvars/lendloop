"""The row on the near flank: the blade plate in its window, the grille and the rating under it."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BODY, FLANK, GRILLE, PLATE, RATING


class Flank:
	"""Its x runs along the tool and its y up the near flank."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	@property
	def span(self) -> tuple[tuple[float, float], tuple[float, float]]:
		"""Opposite corners of the flat that the window and the holes are cut from."""
		right = GRILLE.first_column + (GRILLE.columns - 1) * GRILLE.pitch + GRILLE.radius
		half = PLATE.height / 2 + FLANK.margin
		return ((PLATE.left - FLANK.margin, FLANK.center_z - half), (right + FLANK.margin, FLANK.center_z + half))

	def pockets(self) -> list[Pocket]:
		return [self._window(), *self._grille()]

	def build(self) -> None:
		"""Everything that sits on the flank. The spare blades belong to the blades."""
		self._plate()
		self._labels()
		self._rating()

	def _frame(self, x: float, z: float, proud: float) -> Frame:
		"""A frame on a face that stands proud of the flank, whose w leaves the body."""
		return Frame(
			Vector((x, -BODY.half_width - proud, z)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)

	def _plate(self) -> None:
		"""The black plate with a recess for each spare blade."""
		paths = self.geometry.paths
		length, height = PLATE.recess
		recesses = [
			Pocket(
				paths.box(
					(PLATE.recess_left + length / 2, FLANK.center_z + rise), (length, height), PLATE.recess_corner
				),
				depth=PLATE.recess_depth,
				lip=PLATE.recess_lip,
			)
			for rise in PLATE.recess_rise
		]
		self.geometry.add(
			"plate",
			self.geometry.slabs.build(
				self._frame(0.0, 0.0, PLATE.proud),
				paths.box((PLATE.left + PLATE.width / 2, FLANK.center_z), (PLATE.width, PLATE.height), PLATE.corner),
				span=(-PLATE.thickness, 0.0),
				bevel=(PLATE.back_edge, PLATE.edge),
				end_pockets=recesses,
			),
			Finish.MATTE_BLACK,
		)

	def _labels(self) -> None:
		for text, rise in zip(PLATE.labels, PLATE.recess_rise):
			frame = self._frame(PLATE.label_left, FLANK.center_z + rise, PLATE.proud)
			self.geometry.add(
				f"label-{text}",
				self.geometry.lettering.flat(text, frame=frame, cap_height=PLATE.label_height, align="left"),
				Finish.LIGHT_PRINT,
			)

	def _rating(self) -> None:
		frame = self._frame(GRILLE.first_column - GRILLE.radius, RATING.height, 0.0)
		self.geometry.add(
			"rating",
			self.geometry.lettering.flat(RATING.text, frame=frame, cap_height=RATING.cap_height, align="left"),
			Finish.DARK_PRINT,
		)

	def _window(self) -> Pocket:
		"""Cut the body needs for the plate."""
		return Pocket(
			self.geometry.paths.box(
				(PLATE.left + PLATE.width / 2, FLANK.center_z),
				(PLATE.width + 2 * PLATE.groove, PLATE.height + 2 * PLATE.groove),
				PLATE.corner + PLATE.groove,
			),
			depth=PLATE.thickness - PLATE.proud,
			lip=PLATE.window_edge,
		)

	def _grille(self) -> list[Pocket]:
		middle = GRILLE.first_column + (GRILLE.columns - 1) * GRILLE.pitch / 2
		return [
			Pocket(
				self.geometry.paths.circle(center, GRILLE.radius, segments=GRILLE.segments),
				depth=GRILLE.depth,
				lip=GRILLE.lip,
			)
			for center in self.geometry.perforations.grid(
				(middle, FLANK.center_z), pitch=GRILLE.pitch, columns=GRILLE.columns, rows=GRILLE.rows
			)
		]
