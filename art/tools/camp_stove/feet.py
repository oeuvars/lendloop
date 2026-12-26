"""Four black feet under the body."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BODY, FEET


class Feet:
	"""One turned disc at every corner."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		top = BODY.bottom + FEET.sink
		profile = self.geometry.paths.rounded(
			[(0.0, 0.0, 0), (0.0, FEET.radius, FEET.edge), (top, FEET.radius, 0)], closed=False
		)
		along_x, along_y = FEET.spread
		for index, (x, y) in enumerate((x, y) for x in (-along_x, along_x) for y in (-along_y, along_y)):
			frame = Frame(
				Vector((x, y, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
			)
			self.geometry.add(f"foot-{index}", self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
