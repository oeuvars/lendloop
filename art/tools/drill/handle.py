"""Pistol grip with rib panels, trigger and reverse button."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket, Section
from materials.types import Finish

from .constants import GRIP


class Handle:
	"""Everything mounted on the raked grip axis.

	Local coordinates are s down the axis, eta toward the rear and y across.
	The front of the grip is at negative eta.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		rake = radians(GRIP.rake_deg)
		self._origin = Vector(GRIP.origin)
		self._down = Vector((sin(rake), 0.0, -cos(rake)))
		self._rear = Vector((cos(rake), 0.0, sin(rake)))
		self._across = Vector((0.0, 1.0, 0.0))

	def build(self) -> None:
		self._grip()
		for side in (-1.0, 1.0):
			self._rib_panel(side)
		self._backstrap()
		self._trigger()
		self._reverse_button()

	def _at(self, s: float, eta: float = 0.0, y: float = 0.0) -> Vector:
		return self._origin + self._down * s + self._rear * eta + self._across * y

	def _axis(self) -> Frame:
		return Frame(self._origin, self._rear, self._across, self._down)

	def _grip(self) -> None:
		lofts = self.geometry.lofts
		axis = self._axis()
		self.geometry.add(
			"grip-neck",
			lofts.build(axis, [Section(*values) for values in GRIP.neck], bevel=0.06),
			Finish.SATIN_BLACK_METAL,
		)
		self.geometry.add(
			"grip-ring",
			lofts.build(axis, [Section(*values) for values in GRIP.ring], bevel=0.02),
			Finish.POLISHED_STEEL,
		)
		# Backs the shadow gaps on both sides of the ring.
		self.geometry.add(
			"grip-core",
			lofts.build(axis, [Section(0.42, 2.2, 1.55, 1.0), Section(1.05, 2.2, 1.55, 1.0)], bevel=0.05),
			Finish.BLACK_POLYMER,
		)
		self.geometry.add(
			"grip",
			lofts.build(axis, [Section(*values) for values in GRIP.sections], bevel=0.1),
			Finish.BLACK_POLYMER,
		)

	def _rib_panel(self, side: float) -> None:
		outward = self._across * side
		center = self._at(GRIP.panel_center, eta=0.08, y=GRIP.flank * side)
		self.geometry.add(
			"grip-panel",
			self.geometry.slabs.build(
				Frame(center, self._rear, self._down, outward),
				self.geometry.paths.box((0.0, 0.0), (2.55, GRIP.rib_length + 0.5), 0.45),
				span=(-0.12, 0.05),
				bevel=0.03,
			),
			Finish.BLACK_POLYMER,
		)
		self.geometry.add(
			"grip-ribs",
			self.geometry.hardware.ribs(
				Frame(center + outward * 0.045, self._rear, self._down, outward),
				count=GRIP.rib_count,
				pitch=GRIP.rib_pitch,
				width=GRIP.rib_width,
				length=GRIP.rib_length,
				height=GRIP.rib_height,
				crown=GRIP.rib_crown,
			),
			# The satin metal sheen lets the strip lights draw a line along every rib.
			Finish.SATIN_BLACK_METAL,
		)

	def _backstrap(self) -> None:
		"""A rubber strip that follows the palm swell."""
		keys = [
			# The centre rides just inside the rear face, which is shift plus half depth.
			Section(s, 0.16, 0.55, 0.14, shift + half_depth - 0.06)
			for s, half_depth, _, _, shift in GRIP.sections[1:-1]
		]
		self.geometry.add(
			"backstrap",
			self.geometry.lofts.build(self._axis(), keys, bevel=0.1),
			Finish.RUBBER,
		)

	def _trigger(self) -> None:
		paths = self.geometry.paths
		front = -self._rear
		surround = Frame(self._origin, self._across, self._down, front)
		self.geometry.add(
			"trigger-surround",
			self.geometry.slabs.build(
				surround,
				paths.box((0.0, 2.45), (1.6, 2.9), 0.5),
				span=(1.97, 2.49),
				bevel=0.08,
				end_pockets=[Pocket(paths.box((0.0, 2.45), (1.2, 2.5), 0.3), depth=0.38, lip=0.04)],
			),
			Finish.SATIN_BLACK_METAL,
		)
		# Side view as (distance down the grip, distance forward). The face is dished.
		profile = paths.rounded(
			[
				(1.28, 1.92, 0.2),
				(3.62, 1.92, 0.2),
				(3.62, 3.10, 0.2),
				(3.38, 3.40, 0.18),
				(3.0, 3.16, None),
				(2.6, 3.03, None),
				(2.2, 3.03, None),
				(1.76, 3.17, None),
				(1.28, 3.42, 0.22),
			]
		)
		side = Frame(self._origin, self._down, front, self._across)
		self.geometry.add(
			"trigger",
			self.geometry.slabs.build(side, profile, span=(-0.55, 0.55), bevel=0.13),
			Finish.SATIN_METAL,
		)

	def _reverse_button(self) -> None:
		paths = self.geometry.paths
		lathes = self.geometry.lathes
		center = self._at(1.2, eta=-1.5)
		spindle = Frame(center, self._across, self._rear, self._down)
		self.geometry.add(
			"reverse-button",
			lathes.build(
				spindle,
				paths.rounded(
					[(-2.03, 0.0, 0), (-2.03, 0.32, 0.08), (2.03, 0.32, 0.08), (2.03, 0.0, 0)], closed=False
				),
				segments=128,
			),
			Finish.SATIN_BLACK_METAL,
		)
		for side in (-1.0, 1.0):
			# Deep enough to stay seated where the grip curves away from it.
			bezel = paths.rounded(
				[
					(1.5 * side, 0.37, 0.02),
					(1.9 * side, 0.37, 0.02),
					(1.9 * side, 0.49, 0.035),
					(1.5 * side, 0.49, 0.02),
				]
			)
			self.geometry.add(
				"reverse-bezel",
				lathes.build(spindle, bezel, closed=True, segments=128),
				Finish.BLACK_POLYMER,
			)
		cap = Frame(center - self._across * 2.03, Vector((1, 0, 0)), Vector((0, 0, 1)), -self._across)
		self.geometry.add(
			"reverse-dot",
			self.geometry.lettering.dot(frame=cap, radius=0.065),
			Finish.WHITE_PRINT,
		)
