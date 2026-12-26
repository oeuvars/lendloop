"""The two ice packs."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import PACK, STANCES, Stance


class IcePacks:
	"""Each is a flat milky flask with ribs on its face and a black screw cap on its upper edge."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		for name, stance in STANCES.items():
			self._pack(f"pack-{name}", stance)

	def _pack(self, name: str, stance: Stance) -> None:
		lean = radians(stance.lean_deg)
		along = Vector((1.0, 0.0, 0.0))
		up = Vector((0.0, sin(lean), cos(lean)))
		face = Vector((0.0, -cos(lean), sin(lean)))
		# Leaning, the pack stands on the round edge of its back, so this lowers that edge to the floor.
		low = PACK.edge * (1.0 - cos(lean) - sin(lean))
		flat = Frame(Vector((stance.x, stance.back, low)), along, up, face)
		surface = self.geometry.slabs.build(flat, self._outline(), span=(0.0, PACK.thickness), bevel=PACK.edge)
		self.geometry.add(f"{name}-flask", surface, Finish.MILKY_PLASTIC)
		for index in range(PACK.ribs):
			self._rib(f"{name}-rib-{index}", flat, PACK.rib_start + index * PACK.rib_pitch)
		self._cap(name, flat)

	def _outline(self) -> list[PathPoint]:
		"""The face of a flask with the step out of its upper right corner."""
		length, height = PACK.size
		across, down = PACK.notch
		right = length / 2
		return self.geometry.paths.rounded(
			[
				(-right, 0.0, PACK.corner),
				(right, 0.0, PACK.corner),
				(right, height - down, PACK.notch_corner),
				(right - across, height - down, PACK.notch_corner),
				(right - across, height, PACK.notch_corner),
				(-right, height, PACK.corner),
			]
		)

	def _rib(self, name: str, flat: Frame, rise: float) -> None:
		width = PACK.rib[1]
		outline = self.geometry.paths.box((0.0, rise), PACK.rib, width * 0.49)
		span = (PACK.thickness - PACK.rib_edge, PACK.thickness + PACK.rib_rise)
		surface = self.geometry.slabs.build(flat, outline, span=span, bevel=PACK.rib_edge)
		self.geometry.add(name, surface, Finish.MILKY_PLASTIC)

	def _cap(self, name: str, flat: Frame) -> None:
		length, height = PACK.size
		across, down = PACK.notch
		seat = flat.point(length / 2 - across / 2, height - down, PACK.thickness / 2)
		# The cap screws on upward from the floor of the step, so its axis is the v of the pack.
		axis = Frame(seat, flat.v, flat.u, flat.w)
		top = PACK.neck_rise + PACK.cap_rise
		parts = (
			("neck", PACK.neck, -PACK.cap_root, PACK.neck_rise + PACK.cap_edge, Finish.MILKY_PLASTIC),
			("cap", PACK.cap, PACK.neck_rise, top, Finish.MATTE_BLACK),
		)
		for part, radius, start, end, finish in parts:
			profile = self.geometry.paths.rounded(
				[(start, 0.0, 0), (start, radius, PACK.cap_edge / 2), (end, radius, PACK.cap_edge), (end, 0.0, 0)],
				closed=False,
			)
			self.geometry.add(f"{name}-{part}", self.geometry.lathes.build(axis, profile), finish)
