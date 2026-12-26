"""The black gap line under the base."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .base_form import BaseForm
from .constants import FEET


class Feet:
	"""One dark plate set back under the plate of the base."""

	def __init__(self, geometry: Geometry, base: BaseForm) -> None:
		self.geometry = geometry
		self._base = base

	def build(self) -> None:
		frame = Frame(
			Vector((0.0, 0.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)), Vector((0.0, 0.0, 1.0))
		)
		plate = self.geometry.slabs.build(
			frame,
			self.geometry.paths.rounded(self._base.plan(FEET.inset)),
			span=(0.0, FEET.height),
			bevel=FEET.edge,
		)
		part = self.geometry.add("feet", plate, Finish.MATTE_BLACK)
		part.visible_glossy = False
