"""Steel blade with its printed scale."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.decals import Decals
from geometry.surface import Surface
from geometry.types import Frame
from materials.types import Finish

from .constants import BLADE, HOOK, MOUTH
from .section import BladeSection


class Blade:
	"""A straight curved strip with graduations on both edges and centimetre numbers."""

	def __init__(self, geometry: Geometry, section: BladeSection, decals: Decals) -> None:
		self.geometry = geometry
		self.section = section
		self.decals = decals

	def build(self) -> None:
		self._steel()
		self._ticks()
		self._numerals()

	def _steel(self) -> None:
		end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))
		outline = self.geometry.paths.rounded(
			self.section.band(half_width=BLADE.half_width, low=0.0, high=BLADE.thickness, corner=BLADE.edge_corner)
		)
		steel = self.geometry.add(
			"blade",
			self.geometry.slabs.build(
				end,
				outline,
				span=(BLADE.zero + HOOK.flange_thickness + BLADE.hook_gap, MOUTH.face + MOUTH.proud),
				bevel=BLADE.end_edge,
			),
			Finish.BLADE_YELLOW,
		)
		# Its yellow would otherwise mirror as olive in the black face of the mouth.
		steel.visible_glossy = False

	def _at(self, x: float, y: float) -> Frame:
		"""A flat frame whose sheet is later draped over the blade."""
		return Frame(Vector((x, y, 0.0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))

	def _draped(self, sheet: Surface) -> Surface:
		return self.decals.draped(sheet, height=self.section.top, slope=self.section.slope)

	def _ticks(self) -> None:
		ticks = Surface()
		for millimetre in range(1, int((BLADE.pulled - BLADE.tick_clear) * 10) + 1):
			if millimetre % 10 == 0:
				length, width = BLADE.centimetre
			elif millimetre % 5 == 0:
				length, width = BLADE.half_centimetre
			else:
				length, width = BLADE.millimetre
			for side in (-1.0, 1.0):
				frame = self._at(BLADE.zero + millimetre / 10, side * (BLADE.tick_edge - length / 2))
				ticks.merge(self._draped(self.geometry.lettering.bar(frame=frame, width=width, height=length)))
		self.geometry.add("blade-ticks", ticks, Finish.MATTE_BLACK)

	def _numerals(self) -> None:
		for number in range(1, int(BLADE.pulled) + 1):
			sheet = self.geometry.lettering.flat(
				str(number), frame=self._at(BLADE.zero + number, 0.0), cap_height=BLADE.numeral_height
			)
			self.geometry.add(f"blade-numeral-{number}", self._draped(sheet), Finish.MATTE_BLACK)
