"""Speed selector, gear switch, indicator and labels on the camera side flank."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BODY, CONTROLS


class Controls:
	"""Parts that sit on or in the -Y face of the shell."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._face_y = -BODY.shell_half_depth

	def recesses(self) -> list[Pocket]:
		"""Cuts the shell needs for the selector and the switch."""
		paths = self.geometry.paths
		return [
			Pocket(paths.circle(CONTROLS.knob, 1.12, segments=128), depth=0.12, lip=0.04),
			Pocket(paths.box(CONTROLS.switch, (0.86, 2.0), 0.28), depth=0.3, lip=0.04),
		]

	def build(self) -> None:
		self._selector()
		self._switch()
		self._indicator()
		self._labels()

	def _face(self, x: float, z: float) -> Frame:
		"""A frame for printing on the shell: u reads rightward and v is up."""
		return Frame(Vector((x, self._face_y, z)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))

	def _out(self, x: float, z: float) -> Frame:
		"""A lathe frame whose axis points out of the shell."""
		return Frame(Vector((x, self._face_y, z)), Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)))

	def _selector(self) -> None:
		paths = self.geometry.paths
		lathes = self.geometry.lathes
		x, z = CONTROLS.knob
		axis = self._out(x, z)
		for name, corners in (
			("selector-skirt", [(-0.16, 0.0, 0), (-0.16, 1.07, 0.02), (0.14, 1.07, 0.05), (0.14, 0.0, 0)]),
			("selector-cap", [(0.1, 0.0, 0), (0.1, 0.84, 0), (0.7, 0.84, 0.07), (0.7, 0.0, 0)]),
		):
			self.geometry.add(
				name,
				lathes.build(axis, paths.rounded(corners, closed=False)),
				Finish.SATIN_BLACK_METAL,
			)
		self.geometry.add(
			"selector-knurl",
			lathes.knurl(axis, span=(0.17, 0.62), radius=0.94, inner=0.5, teeth=72, depth=0.055),
			Finish.SATIN_BLACK_METAL,
		)

		angle = radians(CONTROLS.pointer_deg)
		radial = Vector((cos(angle), 0.0, sin(angle)))
		tangent = Vector((-sin(angle), 0.0, cos(angle)))
		top = Frame(Vector((x, self._face_y - 0.7, z)) + radial * 0.48, radial, tangent, Vector((0, -1, 0)))
		self.geometry.add(
			"selector-pointer",
			self.geometry.lettering.bar(frame=top, width=0.5, height=0.095),
			Finish.WHITE_PRINT,
		)

		for index in range(9):
			dot_angle = radians(225.0 - 33.75 * index)
			position = self._face(
				x + CONTROLS.arc_radius * cos(dot_angle), z + CONTROLS.arc_radius * sin(dot_angle)
			)
			self.geometry.add(
				f"selector-dot-{index}",
				self.geometry.lettering.dot(frame=position, radius=0.028 + 0.0025 * index),
				Finish.BLACK_PRINT,
			)

	def _switch(self) -> None:
		paths = self.geometry.paths
		slabs = self.geometry.slabs
		x, z = CONTROLS.switch
		# Extrudes a face outline (x, z) toward +Y, so levels are y coordinates.
		side = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))
		floor = self._face_y + 0.3
		self.geometry.add(
			"switch-plate",
			slabs.build(side, paths.box((x, z), (0.78, 1.92), 0.24), span=(floor - 0.07, floor + 0.05), bevel=0.02),
			Finish.BLACK_POLYMER,
		)
		top = self._face_y - 0.38
		raised = z + 0.42
		self.geometry.add(
			"switch-toggle",
			slabs.build(side, paths.box((x, raised), (0.64, 0.94), 0.16), span=(top, floor), bevel=(0.09, 0.02)),
			Finish.SATIN_BLACK_METAL,
		)
		grip = Frame(Vector((x, top, raised)), Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, -1, 0)))
		self.geometry.add(
			"switch-ribs",
			self.geometry.hardware.ribs(grip, count=5, pitch=0.14, width=0.07, length=0.42, height=0.045),
			Finish.SATIN_BLACK_METAL,
		)

	def _indicator(self) -> None:
		profile = self.geometry.paths.rounded(
			[(-0.02, 0.0, 0), (-0.02, 0.11, 0), (0.025, 0.11, 0.03), (0.06, 0.0, 0)], closed=False
		)
		self.geometry.add(
			"indicator",
			self.geometry.lathes.build(self._out(CONTROLS.legend_x, 2.2), profile, segments=64),
			Finish.RED_PRINT,
		)

	def _labels(self) -> None:
		lettering = self.geometry.lettering
		knob_x, knob_z = CONTROLS.knob
		switch_x, switch_z = CONTROLS.switch
		legend = CONTROLS.legend_x
		for name, text, x, z, cap in (
			# Mirrored about the gap at the foot of the dotted arc.
			("label-min", "MIN", knob_x - 0.95, knob_z - 1.55, 0.22),
			("label-max", "MAX", knob_x + 0.95, knob_z - 1.55, 0.22),
			("label-one", "1", switch_x - 0.8, switch_z + 0.45, 0.3),
			("label-two", "2", switch_x - 0.8, switch_z - 0.45, 0.3),
			("label-drill", "DRILL", legend, 1.62, 0.23),
			("label-screw", "SCREW", legend, 0.92, 0.23),
		):
			self.geometry.add(
				name, lettering.flat(text, frame=self._face(x, z), cap_height=cap), Finish.BLACK_PRINT
			)
		self.geometry.add(
			"legend-rule",
			lettering.bar(frame=self._face(legend, 1.27), width=1.05, height=0.022),
			Finish.BLACK_PRINT,
		)
