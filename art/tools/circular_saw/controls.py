"""The orange trigger under the bar of the loop and the black button of the safety lock on its flank."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from fittings import Fittings
from geometry import Geometry
from geometry.types import Field, Frame
from materials.types import Finish

from .constants import BUTTON, RATING, TRIGGER


class Controls:
	"""The shared trigger and the button beside it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self, *, loop: Field) -> None:
		self._fittings.trigger(TRIGGER, bar=loop)
		self._button(loop)

	def _button(self, loop: Field) -> None:
		x, z = BUTTON.place
		outside, inside = RATING.search
		for _step in range(RATING.bisections):
			middle = (outside + inside) / 2
			if loop(np.float64(x), np.float64(middle), np.float64(z)) > 0:
				outside = middle
			else:
				inside = middle
		axis = Frame(
			Vector((x, outside + BUTTON.root, z)),
			Vector((0.0, -1.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((1.0, 0.0, 0.0)),
		)
		top = BUTTON.root + BUTTON.proud
		profile = [
			(0.0, 0.0, 0.0),
			(0.0, BUTTON.radius, BUTTON.edge / 4),
			(top, BUTTON.radius, BUTTON.edge),
			(top, 0.0, 0.0),
		]
		surface = self.geometry.lathes.build(axis, self.geometry.paths.rounded(profile, closed=False))
		self.geometry.add("safety-button", surface, Finish.TURNED_BLACK)
