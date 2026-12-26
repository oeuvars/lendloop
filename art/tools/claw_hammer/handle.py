"""The ash handle, the lacquered grip over it and the dipped tip."""

from __future__ import annotations

from math import ceil, cos, pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .constants import COATS, HANDLE, HANDLE_MESH
from .section import Section
from .types import Ring


class Handle:
	"""Each of the three parts is a closed skin of oval rings. What lies under a coat stays hidden."""

	def __init__(self, geometry: Geometry, section: Section) -> None:
		self.geometry = geometry
		self._section = section

	def build(self) -> None:
		self.geometry.add("handle-wood", self._skin(self._wood()), Finish.ASH_WOOD)
		self.geometry.add("handle-grip", self._skin(self._grip()), Finish.OFF_WHITE_PLASTIC)
		tip = self.geometry.add("handle-tip", self._skin(self._tip()), Finish.ORANGE_PLASTIC)
		# Or it tints the grip beside it pink.
		tip.visible_glossy = tip.visible_diffuse = False

	def _wood(self) -> list[Ring]:
		"""The sawn end with its rounded edge, then the bare wood up to under the grip."""
		edge = HANDLE.start_edge
		a, _ = self._section.half_axes(HANDLE.start)
		# The share of the end that is flat, and the guard ring just inside its edge.
		flat = 1.0 - edge / float(a)
		rings = [
			Ring(HANDLE.start, 0.0, flat * step / HANDLE_MESH.face_steps)
			for step in range(HANDLE_MESH.face_steps)
		]
		rings.append(Ring(HANDLE.start, 0.0, flat - HANDLE_MESH.guard))
		for step in range(HANDLE_MESH.round_steps + 1):
			angle = pi / 2 * step / HANDLE_MESH.round_steps
			rings.append(Ring(HANDLE.start + edge * (1 - cos(angle)), -edge * (1 - sin(angle))))
		rings.extend(self._run(HANDLE.start + edge, HANDLE.wood_end, 0.0)[1:])
		rings.append(Ring(HANDLE.wood_end, 0.0, 0.0))
		return rings

	def _grip(self) -> list[Ring]:
		rings = self._dipped(COATS.grip_start, under=0.0, proud=COATS.grip_proud)
		rings.extend(self._run(rings[-1].x, COATS.grip_end, COATS.grip_proud)[1:])
		rings.append(Ring(COATS.grip_end, COATS.grip_proud, 0.0))
		return rings

	def _tip(self) -> list[Ring]:
		proud, edge = COATS.tip_proud, COATS.end_edge
		corner = HANDLE.end - COATS.end_crown - edge
		rings = self._dipped(COATS.tip_start, under=COATS.grip_proud, proud=proud)
		rings.extend(self._run(rings[-1].x, corner, proud)[1:])
		for step in range(1, HANDLE_MESH.round_steps * 2 + 1):
			angle = pi / 2 * step / (HANDLE_MESH.round_steps * 2)
			rings.append(Ring(corner + edge * sin(angle), proud - edge * (1 - cos(angle))))
		for step in range(1, HANDLE_MESH.face_steps + 1):
			share = 1.0 - step / HANDLE_MESH.face_steps
			rings.append(Ring(HANDLE.end - COATS.end_crown * share**2, proud - edge, share))
		return rings

	def _dipped(self, start: float, *, under: float, proud: float) -> list[Ring]:
		"""The rounded front edge of a coat that begins at start over a skin that stands under proud."""
		inner = under - COATS.tuck
		rings = [Ring(start, inner, 0.0), Ring(start, inner, 1.0)]
		for step in range(1, HANDLE_MESH.round_steps + 1):
			angle = pi / 2 * step / HANDLE_MESH.round_steps
			rings.append(Ring(start + COATS.dip_edge * (1 - cos(angle)), inner + (proud - inner) * sin(angle)))
		return rings

	def _run(self, start: float, end: float, proud: float) -> list[Ring]:
		"""Evenly spaced rings along the handle."""
		count = ceil((end - start) / HANDLE_MESH.spacing)
		return [Ring(start + (end - start) * step / count, proud) for step in range(count + 1)]

	def _skin(self, rings: list[Ring]) -> Surface:
		surface = Surface(crease_deg=HANDLE_MESH.crease_deg)
		turns = [
			(cos(2 * pi * step / HANDLE_MESH.segments), sin(2 * pi * step / HANDLE_MESH.segments))
			for step in range(HANDLE_MESH.segments)
		]
		loops = []
		for ring in rings:
			if ring.share <= 0.0:
				loops.append([surface.vertex(Vector((ring.x, 0.0, 0.0)))])
				continue
			a, b = (float(half) for half in self._section.half_axes(ring.x))
			up, deep = (a + ring.proud) * ring.share, (b + ring.proud) * ring.share
			loops.append([surface.vertex(Vector((ring.x, deep * sine, up * cosine))) for cosine, sine in turns])
		for first, second in zip(loops, loops[1:]):
			surface.bridge(first, second)
		return surface
