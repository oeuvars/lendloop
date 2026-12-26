"""The rungs of both sections and their collars."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import RUNG, SECTIONS, SIDES, STILE, SectionDimensions


class Rungs:
	"""Eased aluminium boxes with three fine grooves, each set in a black collar at both ends."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for section in SECTIONS:
			for number in range(1, section.rungs + 1):
				self._rung(f"rung-{section.name}-{number}", section, section.rung(number))
				for side, sign in SIDES.items():
					self._collar(f"rung-collar-{section.name}-{number}-{side}", section, section.rung(number), sign)

	def _rung(self, name: str, section: SectionDimensions, x: float) -> None:
		paths = self.geometry.paths
		width, height = RUNG.size
		reach = section.inner_face + RUNG.sink
		length = 2 * reach - 2 * RUNG.sink
		grooves = [
			Pocket(
				paths.box(
					(x + (index - (RUNG.grooves - 1) / 2) * RUNG.groove_pitch, 0.0),
					(RUNG.groove_width, length),
					RUNG.groove_width / 2,
				),
				depth=RUNG.groove_depth,
				lip=RUNG.groove_lip,
			)
			for index in range(RUNG.grooves)
		]
		plan = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				plan,
				paths.box((x, 0.0), (width, 2 * reach), RUNG.corner),
				span=(section.level - height / 2, section.level + height / 2),
				bevel=RUNG.ease,
				end_pockets=grooves,
			),
			Finish.SATIN_ALUMINIUM,
		)

	def _collar(self, name: str, section: SectionDimensions, x: float, sign: float) -> None:
		width, height = RUNG.size
		across = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0.0, sign, 0.0)))
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				across,
				self.geometry.paths.box(
					(x, section.level),
					(width + 2 * RUNG.collar_lap, height + 2 * RUNG.collar_lap),
					RUNG.ease + RUNG.collar_lap,
				),
				# The crown of the stile covers the face, so the collar never shows a gap against it.
				span=(section.inner_face - RUNG.collar_length, section.inner_face + STILE.crown),
				bevel=RUNG.collar_edge,
			),
			Finish.MATTE_BLACK,
		)
