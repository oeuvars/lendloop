"""The off-white moulding: a box and a hand loop that grow into each other, in two halves, with a pad on the loop."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from geometry import Geometry
from geometry.seams import Seams
from geometry.surface import Surface
from geometry.types import Bounds, Field, Frame, Perforated, Pocket
from materials.types import Finish

from .constants import BODY, LOOP, MOULDING, PAD, SEAM


class Body:
	"""Meshes the moulding from its signed distance, parts it and cuts the flank's window and holes into it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._seams = Seams(SEAM)

	def build(self, *, span: tuple[tuple[float, float], tuple[float, float]], pockets: list[Pocket]) -> None:
		"""pockets are cut into the near flank, whose flat inside span is filled again round them."""
		near, far, pad = self.parted()
		flank = self.recessed(near, span=span, pockets=pockets)
		for name, surface, finish in (
			("body-near", near, Finish.OFF_WHITE_PLASTIC),
			("body-far", far, Finish.OFF_WHITE_PLASTIC),
			("body-pad", pad, Finish.MATTE_BLACK),
			("body-core", self.core(span=span), Finish.OFF_WHITE_PLASTIC),
			("body-face", flank.sheet, Finish.OFF_WHITE_PLASTIC),
			("body-dark", flank.floors, Finish.MATTE_BLACK),
		):
			part = self.geometry.add(name, surface, finish)
			# The unlit underside, mirrored in the shoe, would cloud the aluminium. The refilled flank and
			# the linings stay, or the black inside the holes would mirror the room through them.
			part.visible_glossy = name in ("body-face", "body-dark")

	def parted(self) -> tuple[Surface, Surface, Surface]:
		"""The near half, the far half and the pad, each rolled over into the grooves between them."""
		field = self.field()
		skin = self.geometry.solids.mesh(field, self._bounds, cell=MOULDING.cell)
		pad = self.geometry.fields.outline(list(PAD.region))

		def near_side(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(-y, pad(x, z))

		def far_side(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.minimum(y, pad(x, z))

		def inlay(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			return np.broadcast_to(-pad(x, z), np.broadcast_shapes(x.shape, y.shape, z.shape))

		near, far, inlaid = (
			self._seams.kept(skin, solid=field, side=side)[0] for side in (near_side, far_side, inlay)
		)
		return near, far, inlaid

	def core(self, *, span: tuple[tuple[float, float], tuple[float, float]]) -> Surface:
		"""The floor under the grooves. It is left out behind span, where it would show in the window and holes."""
		field = self.field()
		(left, low), (right, high) = span
		behind = MOULDING.core_relief - BODY.half_width

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			window = np.minimum(np.minimum(x - left, right - x), np.minimum(z - low, high - z))
			return np.maximum(field(x, y, z) + MOULDING.core_inset, np.minimum(window, behind - y))

		return self.geometry.solids.mesh(distance, self._bounds, cell=MOULDING.core_cell)

	def recessed(
		self, surface: Surface, *, span: tuple[tuple[float, float], tuple[float, float]], pockets: list[Pocket]
	) -> Perforated:
		# u reads rightward, v is up and w leaves the near flank.
		flank = Frame(
			Vector((0.0, -BODY.half_width, 0.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		return self.geometry.solids.recess(surface, flank, span=span, pockets=pockets)

	@property
	def _bounds(self) -> Bounds:
		room = MOULDING.clearance
		return (
			(BODY.nose - room, -BODY.half_width - room, BODY.bottom - room),
			(BODY.rear + room, BODY.half_width + room, LOOP.top + room),
		)

	def field(self) -> Field:
		"""The signed distance of the whole moulding."""
		fields = self.geometry.fields
		plan = fields.outline(
			[
				(BODY.nose, -BODY.half_width, BODY.corner),
				(BODY.rear, -BODY.half_width, BODY.corner),
				(BODY.rear, BODY.half_width, BODY.corner),
				(BODY.nose, BODY.half_width, BODY.corner),
			]
		)
		# Top, underside and chin only. Were the end faces in both outlines, rounding the two
		# against each other would pull those faces in.
		fore, aft = BODY.nose - BODY.overrun, BODY.rear + BODY.overrun
		side = fields.outline(
			[
				(fore, BODY.chin_z, BODY.under_edge),
				(BODY.chin_x, BODY.chin_z, BODY.chin_inner),
				(BODY.chin_x, BODY.bottom, BODY.chin_outer),
				(aft, BODY.bottom, BODY.under_edge),
				(aft, BODY.top, BODY.top_edge),
				(fore, BODY.top, BODY.top_edge),
			]
		)
		loop = self.loop()

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			low, high = BODY.edge_blend
			edge = BODY.under_edge + (BODY.top_edge - BODY.under_edge) * fields.eased(z, start=low, end=high)
			box = fields.shared(plan(x, y), side(x, z), edge)
			return fields.joined(box, loop(x, y, z), LOOP.fillet)

		return distance

	def loop(self) -> Field:
		"""The signed distance of the hand loop alone, on which the trigger sits."""
		fields = self.geometry.fields
		front_foot, rear_foot = LOOP.feet
		front, rear = LOOP.span
		outer = fields.outline(
			[
				(front, front_foot, LOOP.buried),
				(rear, rear_foot, LOOP.buried),
				(rear, LOOP.top, LOOP.rear_radius),
				(front, LOOP.top, LOOP.front_radius),
			]
		)
		left, right = LOOP.hole_span
		front_radius, rear_radius = LOOP.hole_radii
		hole = fields.outline(
			[
				(left, LOOP.hole_bottom, LOOP.buried),
				(right, LOOP.hole_bottom, LOOP.buried),
				(right, LOOP.hole_top, rear_radius),
				(left, LOOP.hole_top, front_radius),
			]
		)

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			ring = fields.cut(outer(x, z), hole(x, z), 0.0)
			return fields.shared(ring, np.abs(y) - LOOP.width / 2, LOOP.roll)

		return distance
