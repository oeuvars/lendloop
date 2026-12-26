"""The litres printed on the near side of the body."""

from __future__ import annotations

from math import gamma

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.surface import Surface
from geometry.types import Sheet
from materials.types import Finish

from .constants import BODY, SCALE, SHELL
from .shell import Shell


class Scale:
	"""A level mark for every second litre at the height that volume gives, laid onto the curved wall."""

	def __init__(self, geometry: Geometry, shell: Shell) -> None:
		self.geometry = geometry
		self._shell = shell

	def build(self) -> None:
		for litres in SCALE.litres:
			self._mark(litres, self._level(litres))

	def _level(self, litres: int) -> float:
		"""Height of the water when that much is in the can."""
		power = SHELL.squareness
		# Area of a superellipse as a share of the rectangle round it.
		share = gamma(1.0 + 1.0 / power) ** 2 / gamma(1.0 + 2.0 / power)
		wanted, held, z = litres * SCALE.litre, 0.0, BODY.floor
		while held < wanted:
			a, b = (half - BODY.wall for half in self._shell.half(z))
			held += 4.0 * share * a * b * SCALE.step
			z += SCALE.step
		return z

	def _mark(self, litres: int, z: float) -> None:
		full = litres == SCALE.litres[-1]
		tick = self.geometry.lettering.filled(
			f"{litres} l" if full else str(litres),
			cap_height=SCALE.cap_height if full else SCALE.small_cap_height,
			align="left",
		)
		self._print(f"scale-number-{litres}", tick, Vector((SCALE.number_x, 0.0, z)))
		width, height = SCALE.tick
		corners = [(0.0, -height / 2), (width, -height / 2), (width, height / 2), (0.0, height / 2)]
		bar: Sheet = (corners, [[0, 1, 2, 3]])
		self._print(f"scale-tick-{litres}", bar, Vector((SCALE.number_x - width - SCALE.tick_gap, 0.0, z)))

	def _print(self, name: str, sheet: Sheet, anchor: Vector) -> None:
		"""Lays a flat sheet onto the near wall, its u along X and its v up, from the anchor."""
		points, faces = self.geometry.sheets.sliced(sheet, step=SCALE.slice)
		surface = Surface()
		for u, v in points:
			x, z = anchor.x + u, anchor.z + v
			on_wall = Vector((x, self._shell.surface(x, z, -1.0), z))
			normal = self._shell.normal(on_wall)
			surface.vertex(on_wall + normal * TESSELLATION.print_lift, normal)
		for face in faces:
			surface.face(face)
		self.geometry.add(name, surface, Finish.DARK_PRINT)
