"""The smoked tank for dirty water, with the black lip across its top and its latch."""

from __future__ import annotations

from geometry import Geometry
from materials.types import Finish

from .constants import DIRTY_TANK, GRIP_LIP
from .lean import Lean
from .prisms import Prisms
from .shells import Shells
from .tanks import Tanks


class DirtyTank:
	"""Meshes the tank as a shell and sets the lip and the latch on its front."""

	def __init__(self, geometry: Geometry, lean: Lean, prisms: Prisms, shells: Shells, tanks: Tanks) -> None:
		self.geometry = geometry
		self._lean = lean
		self._prisms = prisms
		self._shells = shells
		self._tanks = tanks

	def build(self) -> None:
		solid = self._tanks.solid(DIRTY_TANK)
		bounds = self._lean.bounds(DIRTY_TANK.outline, DIRTY_TANK.half_width, room=DIRTY_TANK.cell * 2)
		surface = self._shells.mesh(self._lean.field(solid), bounds, wall=DIRTY_TANK.wall, cell=DIRTY_TANK.cell)
		self.geometry.add("dirty-tank", surface, Finish.SMOKED_PLASTIC)
		self._black("dirty-tank-lip", GRIP_LIP.outline, GRIP_LIP.half_width, GRIP_LIP.edge)
		self._black("dirty-tank-latch", GRIP_LIP.latch, GRIP_LIP.latch_half_width, GRIP_LIP.latch_edge)

	def _black(self, name: str, outline: tuple[tuple[float, ...], ...], half_width: float, edge: float) -> None:
		solid = self._prisms.upright(outline, half_width=half_width, edge=edge)
		bounds = self._lean.bounds(outline, half_width, room=GRIP_LIP.cell * 2)
		surface = self.geometry.solids.mesh(self._lean.field(solid), bounds, cell=GRIP_LIP.cell)
		self.geometry.add(name, surface, Finish.MATTE_BLACK)
