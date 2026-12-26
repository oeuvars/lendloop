"""The clear hood over the brush with its rim, and the black lip that runs along the floor."""

from __future__ import annotations

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Bounds
from materials.types import Finish

from .constants import NOZZLE
from .prisms import Prisms
from .shells import Shells


class Nozzle:
	"""Meshes the hood as a shell and the lip under its front edge."""

	def __init__(self, geometry: Geometry, prisms: Prisms, shells: Shells) -> None:
		self.geometry = geometry
		self._prisms = prisms
		self._shells = shells

	def build(self) -> None:
		hood = self._prisms.upright(NOZZLE.outline, half_width=NOZZLE.half_width, edge=NOZZLE.edge)
		surface = self._shells.mesh(
			hood, self._bounds(NOZZLE.outline, NOZZLE.half_width), wall=NOZZLE.wall, cell=NOZZLE.cell
		)
		body, rim = self._parted(surface)
		self.geometry.add("nozzle-hood", body, Finish.CLEAR_LENS)
		self.geometry.add("nozzle-hood-rim", rim, Finish.LENS_EDGE)

		lip = self._prisms.upright(NOZZLE.lip_outline, half_width=NOZZLE.lip_half_width, edge=NOZZLE.lip_edge)
		bounds = self._bounds(NOZZLE.lip_outline, NOZZLE.lip_half_width)
		self.geometry.add("nozzle-lip", self.geometry.solids.mesh(lip, bounds, cell=NOZZLE.cell), Finish.MATTE_BLACK)

	def _parted(self, surface: Surface) -> tuple[Surface, Surface]:
		"""The faces of the hood and those of the rounded rim round its two ends."""
		low, high = NOZZLE.rim
		body, rim = Surface(), Surface()
		for part, wanted in ((body, False), (rim, True)):
			renumbered: dict[int, int] = {}
			for face in surface.faces:
				sideways = abs(sum(surface.normals[index].y for index in face)) / len(face)
				if (low < sideways < high) != wanted:
					continue
				for index in face:
					if index not in renumbered:
						renumbered[index] = part.vertex(surface.vertices[index], surface.normals[index])
				part.face([renumbered[index] for index in face])
		return body, rim

	def _bounds(self, outline: tuple[tuple[float, ...], ...], half_width: float) -> Bounds:
		room = NOZZLE.cell * 2
		x_values = [corner[0] for corner in outline]
		z_values = [corner[1] for corner in outline]
		return (
			(min(x_values) - room, -half_width - room, min(z_values) - room),
			(max(x_values) + room, half_width + room, max(z_values) + room),
		)
