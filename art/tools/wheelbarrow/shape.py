"""Where the two skins of the tray lie at every height."""

from __future__ import annotations

from math import acos, atan2, cos, pi, sin, tan

from .constants import SCALE, TRAY, WALLS


class TrayShape:
	"""In plan the tray is a rounded rectangle that grows with height.

	Each wall rises from the floor through a round bend, leans out to the rim and swells a
	little on the way. The inner skin lies one thickness of the sheet inside the outer one.
	"""

	def lean(self, wall: str) -> float:
		"""Angle between the floor and a wall, measured on the outside of the straight line."""
		floor, rim = WALLS[wall]
		return atan2(TRAY.rim_level - TRAY.floor_level, rim - TRAY.rim_radius - floor)

	def reach(self, wall: str, level: float, *, inner: bool = False) -> float:
		"""Distance of a skin from the origin toward a wall."""
		floor, bend = self._foot(inner)
		lean = self.lean(wall)
		turn = self._turn(level, lean, inner=inner)
		if turn < lean:
			flat = self._straight(wall, floor, inner=inner) - bend * tan(lean / 2)
			return flat + bend * sin(turn) + self._bulge(level)
		return self._straight(wall, level, inner=inner) + self._bulge(level)

	def slope(self, wall: str, level: float, *, inner: bool = False) -> float:
		"""How fast that reach grows with height. It has no value at the very foot, where a skin is level."""
		height = TRAY.rim_level - TRAY.floor_level
		swelling = TRAY.swell * pi / height * sin(2 * pi * (level - TRAY.floor_level) / height)
		return 1 / tan(self._turn(level, self.lean(wall), inner=inner)) + swelling

	def corner(self, level: float, *, inner: bool = False) -> float:
		"""Corner radius in plan, which shrinks with the sides through the bend at the foot."""
		share = (level - TRAY.floor_level) / (TRAY.rim_level - TRAY.floor_level)
		grown = TRAY.floor_corner + (TRAY.rim_corner - TRAY.floor_corner) * share
		# How far the bend at the foot holds the side back from where the straight wall would be.
		straight = self._straight("flank", level, inner=inner) + self._bulge(level)
		held = straight - self.reach("flank", level, inner=inner)
		return grown - held - (TRAY.thickness if inner else 0.0)

	def corner_slope(self, level: float, *, inner: bool = False) -> float:
		"""How fast the corner radius grows with height."""
		lean = self.lean("flank")
		grown = (TRAY.rim_corner - TRAY.floor_corner) / (TRAY.rim_level - TRAY.floor_level)
		return grown + 1 / tan(self._turn(level, lean, inner=inner)) - 1 / tan(lean)

	def level_holding(self, share: float, *, full: float) -> float:
		"""Height to which a share of what the tray holds up to full comes, as in a measuring jug."""
		low, high = self._foot(True)[0], full
		wanted = share * self._volume(full)
		for _halving in range(SCALE.halvings):
			middle = (low + high) / 2
			low, high = (middle, high) if self._volume(middle) < wanted else (low, middle)
		return (low + high) / 2

	def _volume(self, level: float) -> float:
		"""Space inside the tray under a height, summed in level slices."""
		foot = self._foot(True)[0]
		step = (level - foot) / SCALE.slices
		total = 0.0
		for index in range(SCALE.slices):
			middle = foot + (index + 0.5) * step
			front, back, flank = (self.reach(wall, middle, inner=True) for wall in ("front", "back", "flank"))
			total += (front + back) * 2 * flank - (4 - pi) * self.corner(middle, inner=True) ** 2
		return total * step

	def levels(self, *, inner: bool = False) -> list[float]:
		"""Heights of the rings of a skin from the floor to the rim, close together through the bend."""
		floor, bend = self._foot(inner)
		steepest = max(self.lean(wall) for wall in WALLS)
		foot = [floor + bend * (1 - cos(steepest * ring / TRAY.bend_rings)) for ring in range(TRAY.bend_rings + 1)]
		start = foot[-1]
		walls = [start + (TRAY.rim_level - start) * ring / TRAY.wall_rings for ring in range(1, TRAY.wall_rings + 1)]
		return foot + walls

	def _straight(self, wall: str, level: float, *, inner: bool) -> float:
		"""Distance of the straight line of a skin, without the bend at its foot and the swell."""
		floor, _ = self._foot(inner)
		lean = self.lean(wall)
		start = WALLS[wall][0] - (TRAY.thickness * tan(lean / 2) if inner else 0.0)
		return start + (level - floor) / tan(lean)

	def _foot(self, inner: bool) -> tuple[float, float]:
		"""Height of the floor of a skin and the radius of its bend."""
		if inner:
			return TRAY.floor_level + TRAY.thickness, TRAY.bend - TRAY.thickness
		return TRAY.floor_level, TRAY.bend

	def _turn(self, level: float, lean: float, *, inner: bool) -> float:
		"""Angle that a skin has turned up from the floor at a height, which stops at the lean of the wall."""
		floor, bend = self._foot(inner)
		return min(lean, acos(max(0.0, 1 - (level - floor) / bend)))

	def _bulge(self, level: float) -> float:
		"""The swell of the walls, none at the floor and at the rim."""
		share = (level - TRAY.floor_level) / (TRAY.rim_level - TRAY.floor_level)
		return TRAY.swell * sin(pi * share) ** 2
