"""The orange paddle under the bar of a hand grip and the black surround round it."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Field
from materials.types import Finish

from .constants import TRIGGER
from .types import TriggerSpec


class Trigger:
	"""The paddle is a moulding of its own. The surround is a skin laid just under the bar."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self, spec: TriggerSpec, *, bar: Field) -> None:
		"""bar is the signed distance of the bar that the trigger hangs from."""
		self._paddle(spec)
		self._surround(spec, bar)

	def _paddle(self, spec: TriggerSpec) -> None:
		fields = self.geometry.fields
		front, rear = spec.front, spec.rear
		low = spec.underside - spec.hang
		high = spec.underside + TRIGGER.root
		side = fields.outline(
			[
				(front, high, TRIGGER.buried),
				(front, low, TRIGGER.corner),
				(front + TRIGGER.dish_at * (rear - front), low + TRIGGER.dish_rise, TRIGGER.dish_radius),
				(rear, low, TRIGGER.corner),
				(rear, high, TRIGGER.buried),
			]
		)
		half, middle = spec.width / 2, spec.middle

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return fields.shared(side(x, z), np.abs(y - middle) - half, TRIGGER.roll)

		room = 2 * TRIGGER.cell
		bounds = ((front - room, middle - half - room, low - room), (rear + room, middle + half + room, high + room))
		paddle = self.geometry.add(
			"trigger", self.geometry.solids.mesh(distance, bounds, cell=TRIGGER.cell), Finish.ORANGE_PLASTIC
		)
		# Its bounce would tint what is near it pink, and so would its mirror image in steel.
		paddle.visible_diffuse = paddle.visible_glossy = False

	def _surround(self, spec: TriggerSpec, bar: Field) -> None:
		"""A rounded rectangle in plan, dropped onto the underside of the bar, with a rim up into it."""
		surface, border = self._skin(spec, bar)
		self._rim(surface, border)
		self.geometry.add("trigger-surround", surface, Finish.MATTE_BLACK)

	def _skin(self, spec: TriggerSpec, bar: Field) -> tuple[Surface, list[Vector]]:
		"""The face of the surround, and the points of its edge in order."""
		front, rear = spec.front - TRIGGER.margin, spec.rear + TRIGGER.margin
		half = spec.width / 2 + TRIGGER.margin
		radius = TRIGGER.surround_corner
		rows, columns = TRIGGER.grid
		# Rows crowd toward the long edges, where the outline turns fastest.
		across = -half * np.cos(np.linspace(0.0, np.pi, rows + 1))
		past = np.maximum(0.0, np.abs(across) - (half - radius))
		inset = radius - np.sqrt(np.maximum(0.0, radius**2 - past**2))
		share = np.linspace(0.0, 1.0, columns + 1)
		x = (front + inset)[:, None] + share * (rear - front - 2 * inset)[:, None]
		y = np.broadcast_to(spec.middle + across[:, None], x.shape)
		z = self._under(spec, bar, x, y)
		normals = self._outward(bar, x, y, z)

		surface = Surface()
		rings = [
			[
				surface.vertex(Vector((x[row, column], y[row, column], z[row, column])), Vector(normals[row, column]))
				for column in range(columns + 1)
			]
			for row in range(rows + 1)
		]
		for first, second in zip(rings, rings[1:]):
			surface.bridge(first, second, closed=False)

		# Round the edge of the grid, once.
		edge = (
			[(0, column) for column in range(columns)]
			+ [(row, columns) for row in range(rows)]
			+ [(rows, column) for column in range(columns, 0, -1)]
			+ [(row, 0) for row in range(rows, 0, -1)]
		)
		return surface, [Vector((x[at], y[at], z[at])) for at in edge]

	def _rim(self, surface: Surface, border: list[Vector]) -> None:
		"""A wall from the edge of the skin up into the bar."""
		foot, head = [], []
		for index, point in enumerate(border):
			along = border[(index + 1) % len(border)] - border[index - 1]
			normal = Vector((along.y, -along.x, 0.0)).normalized()
			foot.append(surface.vertex(point, normal))
			head.append(surface.vertex(point + Vector((0.0, 0.0, TRIGGER.rim)), normal))
		surface.bridge(foot, head)

	def _under(self, spec: TriggerSpec, bar: Field, x: np.ndarray, y: np.ndarray) -> np.ndarray:
		"""Height at which each point of the plan lies the surround's height below the bar."""
		low = np.full(x.shape, spec.underside - spec.hang)
		high = np.full(x.shape, spec.underside + TRIGGER.reach)
		for _step in range(TRIGGER.bisections):
			middle = (low + high) / 2
			outside = bar(x, y, middle) > TRIGGER.proud
			low = np.where(outside, middle, low)
			high = np.where(outside, high, middle)
		return (low + high) / 2

	def _outward(self, bar: Field, x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
		probe = TRIGGER.probe
		gradient = np.stack(
			[
				bar(x + probe, y, z) - bar(x - probe, y, z),
				bar(x, y + probe, z) - bar(x, y - probe, z),
				bar(x, y, z + probe) - bar(x, y, z - probe),
			],
			axis=-1,
		)
		return gradient / np.linalg.norm(gradient, axis=-1, keepdims=True)
