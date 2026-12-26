"""The black boots at the foot of the base."""

from __future__ import annotations

from math import cos, hypot, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint, Pocket, Section
from materials.types import Finish

from .constants import BASE, BOOT, SIDES, STILE
from .stiles import Stiles


class Boots:
	"""On each base stile one closed shoe that flares down to a grooved sole, with a steel pin through it.

	A groove all round sets the sole off from the shoe above it.
	"""

	def __init__(self, geometry: Geometry, stiles: Stiles) -> None:
		self.geometry = geometry
		self._stiles = stiles

	def build(self) -> None:
		for side, sign in SIDES.items():
			y = sign * BASE.middle_y
			self._sole(f"boot-sole-{side}", y)
			self._groove(f"boot-groove-{side}", y)
			self._shoe(f"boot-shoe-{side}", y)
			self._pin(f"boot-pin-{side}", y)

	def _sole(self, name: str, y: float) -> None:
		width, length = BOOT.tread
		treads = [
			Pocket(
				self.geometry.paths.box(
					((index - (BOOT.treads - 1) / 2) * BOOT.tread_pitch, 0.0), (width, length), width / 2
				),
				depth=BOOT.tread_depth,
				lip=BOOT.tread_lip,
			)
			for index in range(BOOT.treads)
		]
		ground = self._slanted(y, BOOT.sole_x, BOOT.sole_lap)
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				ground.frame,
				ground.outline,
				span=(0.0, BOOT.sole * cos(radians(BOOT.ground_tilt_deg))),
				bevel=(BOOT.sole_edge, BOOT.groove_edge),
				start_pockets=treads,
			),
			Finish.MATTE_BLACK,
		)

	def _groove(self, name: str, y: float) -> None:
		low = BOOT.sole_x + BOOT.sole
		lap = BOOT.sole_lap - BOOT.groove_depth
		# It runs half its width into the parts on both sides, so that no seam opens.
		sections = [
			self._slanted(y, low - BOOT.groove / 2, lap),
			self._slanted(y, low + BOOT.groove * 3 / 2, lap),
		]
		self._loft(name, sections, BOOT.floor_edge)

	def _shoe(self, name: str, y: float) -> None:
		sections = [
			self._slanted(y, BOOT.sole_x + BOOT.sole + BOOT.groove, BOOT.sole_lap),
			self._square(y, BOOT.waist, BOOT.lap),
			self._square(y, BOOT.top, BOOT.lap),
		]
		self._loft(name, sections, (BOOT.groove_edge, BOOT.top_edge))

	def _pin(self, name: str, y: float) -> None:
		reach = STILE.thickness / 2 + STILE.crown + BOOT.lap + BOOT.pin_head
		axis = Frame(Vector((BOOT.pin_x, y, BASE.level)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))
		profile = self.geometry.paths.rounded(
			[
				(-reach, 0.0, 0),
				(-reach, BOOT.pin_radius, BOOT.pin_edge),
				(reach, BOOT.pin_radius, BOOT.pin_edge),
				(reach, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _loft(self, name: str, sections: list[Section], bevel: float | tuple[float, float]) -> None:
		self.geometry.add(name, self.geometry.lofts.build(sections, bevel=bevel), Finish.MATTE_BLACK)

	def _square(self, y: float, x: float, lap: float) -> Section:
		"""The cut square to the stile at a position along X."""
		frame = Frame(Vector((x, y, BASE.level)), Vector((0, 0, 1)), Vector((0, 1, 0)), Vector((1, 0, 0)))
		return Section(frame, self._stiles.outline(lap=lap))

	def _slanted(self, y: float, x: float, lap: float) -> Section:
		"""The cut parallel to the ground that crosses the line of the stile at a position along X."""
		tilt = radians(BOOT.ground_tilt_deg)
		frame = Frame(
			Vector((x, y, BASE.level)),
			Vector((-sin(tilt), 0.0, cos(tilt))),
			Vector((0, 1, 0)),
			Vector((cos(tilt), 0.0, sin(tilt))),
		)
		outline = []
		for point in self._stiles.outline(lap=lap):
			normal_x = point.nx * cos(tilt)
			size = hypot(normal_x, point.ny)
			outline.append(PathPoint(point.x / cos(tilt), point.y, normal_x / size, point.ny / size))
		return Section(frame, outline)
