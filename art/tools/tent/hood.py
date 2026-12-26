"""The orange hood of the vent over the door, the dark vent under it and the strut that holds it open."""

from __future__ import annotations

from math import pi, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from materials.types import Finish

from .arch import DoorArch
from .constants import DOOR, HOOD, VENT


class Hood:
	"""A small awning of cloth sewn on along an arched line and held out at its lip."""

	def __init__(self, geometry: Geometry, arch: DoorArch) -> None:
		self.geometry = geometry
		self._arch = arch

	def build(self) -> None:
		self._awning()
		self._vent()
		self._strut()

	def _point(self, v: float, w: float) -> Vector:
		"""A point of the awning, v across it from -1 to 1 and w from the seam at 0 to the lip at 1."""
		seam = self._arch.on_cloth(DOOR.middle + v * HOOD.half_width, HOOD.seat - HOOD.arch * v * v, lift=HOOD.lift)
		lip = seam + Vector((0.0, -HOOD.reach * (1.0 - HOOD.round * v * v), -HOOD.drop - HOOD.droop * v * v))
		return seam.lerp(lip, w) + Vector((0.0, 0.0, HOOD.crown * sin(pi * w) * (1.0 - v * v)))

	def _normal(self, v: float, w: float) -> Vector:
		across = self._point(min(v + HOOD.probe, 1.0), w) - self._point(max(v - HOOD.probe, -1.0), w)
		along = self._point(v, min(w + HOOD.probe, 1.0)) - self._point(v, max(w - HOOD.probe, 0.0))
		normal = along.cross(across).normalized()
		return normal if normal.z > 0 else -normal

	def _awning(self) -> None:
		columns = [2 * column / HOOD.columns - 1 for column in range(HOOD.columns + 1)]
		rows = [row / HOOD.rows for row in range(HOOD.rows + 1)]
		top, under = Surface(), Surface()
		rings: tuple[list[list[int]], list[list[int]]] = ([], [])
		for w in rows:
			points = [(self._point(v, w), self._normal(v, w)) for v in columns]
			rings[0].append([top.vertex(position, normal) for position, normal in points])
			rings[1].append([under.vertex(position - normal * HOOD.thickness, -normal) for position, normal in points])
		for name, surface, own in (("top", top, rings[0]), ("under", under, rings[1])):
			for first, second in zip(own, own[1:]):
				surface.bridge(first, second, closed=False)
			self._orange(f"hood-{name}", surface)
		# One welt round both sides and the lip closes the two skins.
		edge = [(-1.0, w) for w in rows] + [(v, 1.0) for v in columns[1:]] + [(1.0, w) for w in reversed(rows[:-1])]
		middle = [self._point(v, w) - self._normal(v, w) * HOOD.thickness / 2 for v, w in edge]
		self._orange("hood-welt", self.geometry.sweeps.round(self.geometry.bends.through(middle), HOOD.welt))

	def _orange(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.ORANGE_FABRIC)
		# The pale cloth round it would otherwise mirror the orange as a pink stain.
		part.visible_glossy = False

	def _vent(self) -> None:
		"""A dark opening with round ends and a bound rim, lying just off the cloth under the hood."""
		surface = Surface()
		rings, left, right = [], [], []
		for row in range(VENT.rows + 1):
			t = 2 * row / VENT.rows - 1
			half = VENT.half_width * max(1.0 - abs(t) ** VENT.squareness, VENT.tip) ** (1.0 / VENT.squareness)
			z = VENT.middle + t * VENT.half_height
			ring = []
			for column in range(VENT.columns + 1):
				x = DOOR.middle + half * (2 * column / VENT.columns - 1)
				position = self._arch.on_cloth(x, z, lift=VENT.lift)
				ring.append(surface.vertex(position, position - self._arch.on_cloth(x, z, lift=0.0)))
			rings.append(ring)
			left.append(surface.vertices[ring[0]])
			right.append(surface.vertices[ring[-1]])
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second, closed=False)
		self.geometry.add("hood-vent", surface, Finish.MATTE_BLACK)
		rim = [surface.vertices[index] for index in rings[0][1:-1]]
		top = [surface.vertices[index] for index in reversed(rings[-1][1:-1])]
		loop = [left[0], *rim, *right, *top, *reversed(left[1:])]
		binding = self.geometry.sweeps.round(self.geometry.bends.through(loop, closed=True), VENT.rim)
		self.geometry.add("hood-vent-rim", binding, Finish.MATTE_BLACK)

	def _strut(self) -> None:
		"""It stands on the cloth below the vent, so that one sees it against the pale cloth."""
		foot = self._arch.on_cloth(DOOR.middle, HOOD.strut_foot, lift=0.0)
		head = self._point(0.0, HOOD.strut_hold) - Vector((0.0, 0.0, HOOD.thickness))
		rod = self.geometry.sweeps.round(self.geometry.bends.through([foot, head]), HOOD.strut)
		self.geometry.add("hood-strut", rod, Finish.MATTE_BLACK)
