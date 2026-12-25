"""End hook."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BLADE, HOOK, HOOK_SHADE
from .section import BladeSection


class Hook:
	"""A strap on top of the blade and a flange bent down at its end."""

	def __init__(self, geometry: Geometry, section: BladeSection) -> None:
		self.geometry = geometry
		self.section = section
		self._end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))

	def build(self) -> None:
		self._flange()
		self._strap()

	def _flange(self) -> None:
		half = HOOK.flange_half_width
		bottom = BLADE.underside - HOOK.drop
		corners = [(-half, bottom, HOOK.corner), (half, bottom, HOOK.corner)]
		corners += self.section.arc(half_width=half, offset=BLADE.thickness + HOOK.strap_thickness, corner=HOOK.top_corner)
		self.geometry.add(
			"hook-flange",
			self.geometry.slabs.build(
				self._end,
				self.geometry.paths.rounded(corners),
				span=(BLADE.zero, BLADE.zero + HOOK.flange_thickness),
				bevel=HOOK.flange_edge,
			),
			Finish.SATIN_ALUMINIUM,
			falloff=HOOK_SHADE,
		)

	def _strap(self) -> None:
		low = BLADE.thickness + HOOK.seat_gap
		outline = self.geometry.paths.rounded(
			self.section.band(
				half_width=BLADE.half_width, low=low, high=low + HOOK.strap_thickness, corner=HOOK.strap_corner
			)
		)
		self.geometry.add(
			"hook-strap",
			self.geometry.slabs.build(
				self._end,
				outline,
				span=(BLADE.zero + HOOK.strap_inset, BLADE.zero + HOOK.strap_length),
				bevel=HOOK.strap_edge,
			),
			Finish.SATIN_ALUMINIUM,
			falloff=HOOK_SHADE,
		)
