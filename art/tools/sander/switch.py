"""Black plate on the front face, the slider in its slot and their labels."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Grip, Pocket
from materials.types import Finish

from .constants import BODY, FACE, GRILLE, PLATE


class Switch:
	"""The plate's x runs rightward and its y up the front face. Shown at off."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def window(self) -> Pocket:
		"""Cut the front face needs for the plate."""
		return Pocket(
			self.geometry.paths.box(
				(FACE.plate_x, FACE.center_z),
				(PLATE.width + 2 * PLATE.groove, GRILLE.height + 2 * PLATE.groove),
				PLATE.corner + PLATE.groove,
			),
			depth=PLATE.thickness - PLATE.proud,
			lip=PLATE.window_edge,
		)

	def build(self) -> None:
		self._plate()
		self._slider()
		self._labels()

	def _frame(self) -> Frame:
		"""A frame on the plate face whose w leaves the body."""
		return Frame(
			Vector((0, BODY.front - PLATE.proud, 0)),
			Vector((1, 0, 0)),
			Vector((0, 0, 1)),
			Vector((0, -1, 0)),
		)

	@property
	def _slot(self) -> tuple[float, float, float, float]:
		"""Middle across, width, bottom and top of the slot."""
		width = PLATE.slider[0] + 2 * PLATE.slot_clearance
		middle = FACE.plate_x - PLATE.width / 2 + PLATE.margin + width / 2
		reach = GRILLE.height / 2 - PLATE.margin
		return middle, width, FACE.center_z - reach, FACE.center_z + reach

	@property
	def _positions(self) -> tuple[float, float]:
		"""Height of the middle of the slider at off and at on."""
		_, _, bottom, top = self._slot
		half = PLATE.slider[1] / 2 + PLATE.slot_clearance
		return bottom + half, top - half

	def _plate(self) -> None:
		paths = self.geometry.paths
		middle, width, bottom, top = self._slot
		slot = paths.box(
			(middle, (bottom + top) / 2), (width, top - bottom), PLATE.slider_corner + PLATE.slot_clearance
		)
		self.geometry.add(
			"switch-plate",
			self.geometry.slabs.build(
				self._frame(),
				paths.box((FACE.plate_x, FACE.center_z), (PLATE.width, GRILLE.height), PLATE.corner),
				span=(-PLATE.thickness, 0.0),
				bevel=(PLATE.back_edge, PLATE.edge),
				end_pockets=[Pocket(slot, depth=PLATE.slot_depth, lip=PLATE.slot_lip)],
			),
			Finish.MATTE_BLACK,
		)

	def _slider(self) -> None:
		middle = self._slot[0]
		height = self._positions[0]
		self.geometry.add(
			"slider",
			self.geometry.sliders.build(
				self._frame(),
				center=(middle, height),
				size=PLATE.slider,
				span=(-PLATE.slot_depth, PLATE.slider_height),
				corner=PLATE.slider_corner,
				edge=PLATE.slider_edge,
				grip=Grip(PLATE.grip_lines, PLATE.grip_pitch, PLATE.grip_line, PLATE.grip_depth),
			),
			Finish.ORANGE_PLASTIC,
		)

	def _labels(self) -> None:
		middle, width, _, _ = self._slot
		left = middle + width / 2 + PLATE.label_gap
		for text, height in zip(("off", "on"), self._positions):
			frame = self._frame()
			self.geometry.add(
				f"label-{text}",
				self.geometry.lettering.flat(
					text,
					frame=Frame(frame.point(left, height, 0.0), frame.u, frame.v, frame.w),
					cap_height=PLATE.label_height,
					align="left",
				),
				Finish.LIGHT_PRINT,
			)
