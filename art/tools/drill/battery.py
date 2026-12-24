"""Battery pack and the foot of the grip."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BATTERY


class Battery:
	"""Foot, silver band, block, release latch and charge lamps, with their marks."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# Extrudes a plan outline (x, y) upward.
		self._plan = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		self._face_y = -BATTERY.plan[1] / 2
		self._face_x = BATTERY.center_x - BATTERY.plan[0] / 2

	def build(self) -> None:
		self._block()
		self._latch()
		self._lamps()
		self._markings()

	def _layer(
		self,
		name: str,
		*,
		center_x: float,
		size: tuple[float, float],
		corner: float,
		span: tuple[float, float],
		bevel: float | tuple[float, float],
		finish: Finish,
	) -> None:
		outline = self.geometry.paths.box((center_x, 0.0), size, corner)
		self.geometry.add(name, self.geometry.slabs.build(self._plan, outline, span=span, bevel=bevel), finish)

	def _block(self) -> None:
		length, width = BATTERY.plan
		center = BATTERY.center_x
		corner = BATTERY.corner
		self._layer(
			"grip-foot",
			center_x=BATTERY.foot_x,
			size=(7.0, 4.6),
			corner=1.8,
			span=BATTERY.foot_span,
			bevel=(0.08, 0.5),
			finish=Finish.BLACK_POLYMER,
		)
		self._layer(
			"foot-core",
			center_x=BATTERY.foot_x,
			size=(6.4, 4.0),
			corner=1.6,
			span=(-14.05, -13.85),
			bevel=0.03,
			finish=Finish.BLACK_POLYMER,
		)
		# The band sits just inside the block's outline, between two parting lines.
		self._layer(
			"battery-band",
			center_x=center,
			size=(length - 0.04, width - 0.04),
			corner=corner - 0.02,
			span=BATTERY.band_span,
			bevel=0.085,
			finish=Finish.BRUSHED_ALUMINIUM,
		)
		self._layer(
			"battery-core",
			center_x=center,
			size=(length - 0.7, width - 0.7),
			corner=corner - 0.2,
			span=(-14.35, -14.1),
			bevel=0.05,
			finish=Finish.BLACK_POLYMER,
		)
		self._layer(
			"battery-body",
			center_x=center,
			size=BATTERY.plan,
			corner=corner,
			span=BATTERY.body_span,
			bevel=BATTERY.edge,
			finish=Finish.BLACK_POLYMER,
		)

	def _latch(self) -> None:
		paths = self.geometry.paths
		z = BATTERY.detail_z
		# w points out of the front face, so a level w sits at x = -w.
		front = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((-1, 0, 0)))
		face = -self._face_x
		self.geometry.add(
			"latch-surround",
			self.geometry.slabs.build(
				front,
				paths.box((0.0, z), (3.4, 1.7), 0.4),
				span=(face - 0.4, face + 0.06),
				bevel=0.04,
				end_pockets=[Pocket(paths.box((0.0, z), (3.0, 1.3), 0.24), depth=0.2, lip=0.03)],
			),
			Finish.SATIN_BLACK_METAL,
		)
		self.geometry.add(
			"latch",
			self.geometry.slabs.build(
				front, paths.box((0.0, z), (2.86, 1.16), 0.2), span=(face - 0.2, face + 0.24), bevel=0.07
			),
			Finish.BLACK_POLYMER,
		)
		ridges = Frame(
			Vector((self._face_x - 0.23, 0.0, z)), Vector((0, 0, 1)), Vector((0, 1, 0)), Vector((-1, 0, 0))
		)
		self.geometry.add(
			"latch-ribs",
			self.geometry.hardware.ribs(ridges, count=5, pitch=0.19, width=0.09, length=2.3, height=0.07),
			Finish.SATIN_BLACK_METAL,
		)

	def _lamps(self) -> None:
		paths = self.geometry.paths
		lathes = self.geometry.lathes
		bezel = paths.rounded(
			[(-0.06, 0.14, 0.012), (0.035, 0.14, 0.012), (0.035, 0.215, 0.012), (-0.06, 0.215, 0.012)]
		)
		lens = paths.rounded(
			[(-0.06, 0.0, 0), (-0.06, 0.128, 0), (0.02, 0.128, 0.06), (0.058, 0.0, 0)], closed=False
		)
		for index in range(BATTERY.lamp_count):
			x = BATTERY.lamp_x + BATTERY.lamp_pitch * index
			axis = Frame(
				Vector((x, self._face_y, BATTERY.detail_z)),
				Vector((0, -1, 0)),
				Vector((1, 0, 0)),
				Vector((0, 0, 1)),
			)
			self.geometry.add(
				f"lamp-bezel-{index}",
				lathes.build(axis, bezel, closed=True, segments=64),
				Finish.SATIN_METAL,
			)
			self.geometry.add(
				f"lamp-{index}",
				lathes.build(axis, lens, segments=64),
				Finish.LIT_LAMP if index == 0 else Finish.DARK_LENS,
			)

	def _markings(self) -> None:
		z = BATTERY.detail_z
		for name, text, x, height, cap, align in (
			("latch-label", "PUSH", self._face_x + BATTERY.corner + 0.12, z, 0.19, "left"),
			("rating", "18 V  4.0 Ah", 5.4, z + 0.14, 0.36, "left"),
			("chemistry", "LI-ION", 5.4, z - 0.42, 0.21, "left"),
			("charge-label", "CHARGE", BATTERY.lamp_x - 0.2, z - 0.55, 0.19, "left"),
		):
			face = Frame(Vector((x, self._face_y, height)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))
			self.geometry.add(
				name,
				self.geometry.lettering.flat(text, frame=face, cap_height=cap, align=align),
				Finish.WHITE_PRINT,
			)
		# The same rating on the far side, seen at the end of the turn.
		far = Frame(
			Vector((12.6, -self._face_y, z)), Vector((-1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0))
		)
		self.geometry.add(
			"far-rating",
			self.geometry.lettering.flat("18 V  4.0 Ah", frame=far, cap_height=0.36, align="left"),
			Finish.WHITE_PRINT,
		)
