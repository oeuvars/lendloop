"""The head: one forging of claw, cheek block, neck and poll, painted black round the middle."""

from __future__ import annotations

from math import radians

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np

from geometry import Geometry
from geometry.types import Bounds, Field
from materials.types import Finish

from .constants import BLOCK, CLAW, EYE, FORGING_MESH, POLL
from .section import Section
from .sleeve import Sleeve


class Head:
	"""Meshes the forging from one signed distance, so that all its volumes flow into each other."""

	def __init__(self, geometry: Geometry, section: Section) -> None:
		self.geometry = geometry
		self._section = section
		self._sleeve = Sleeve()

	def build(self) -> None:
		forging = self.geometry.solids.mesh(self.field(), self._bounds, cell=FORGING_MESH.cell)
		steel, paint = self._sleeve.split(forging)
		self.geometry.add("head-steel", steel, Finish.SATIN_STEEL)
		self.geometry.add("head-paint", paint, Finish.MATTE_BLACK)

	@property
	def _bounds(self) -> Bounds:
		room = FORGING_MESH.clearance
		side = max(CLAW.widths[1] / 2, POLL.radius)
		return (
			(min(BLOCK.span_x[0], -POLL.radius) - room, -side - room, POLL.face - room),
			(FORGING_MESH.rear + room, side + room, FORGING_MESH.top + room),
		)

	def field(self) -> Field:
		"""The signed distance of the forging with its eye."""
		fields = self.geometry.fields
		upper = self._upper()
		poll = self._poll()

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			body = fields.joined(upper(x, y, z), poll(x, y, z), POLL.root_fillet)
			a, b = self._section.half_axes(x)
			up, deep = a + EYE.gap, b + EYE.gap
			# Near enough to the distance to an oval, exact on its two axes.
			eye = (np.sqrt((y / deep) ** 2 + (z / up) ** 2) - 1.0) * deep
			return fields.cut(body, eye, EYE.edge)

		return distance

	def _upper(self) -> Field:
		"""Cheek block and claw: one side view, given its width and its slot."""
		fields = self.geometry.fields
		(front, rear), (bottom, top) = BLOCK.span_x, BLOCK.span_z
		block = fields.outline(
			[
				(front, bottom, BLOCK.edge),
				(rear, bottom, BLOCK.edge),
				(rear, top, BLOCK.edge),
				(front, top, BLOCK.edge),
			]
		)
		length = CLAW.radius * radians(CLAW.sweep_deg)
		root, middle, tip = (size / 2 for size in CLAW.thickness)
		# The half thickness runs through its three values along one parabola.
		linear = 4 * middle - 3 * root - tip
		square = 2 * (root + tip - 2 * middle)
		slot_from = CLAW.slot_start * length
		slot_slope = CLAW.slot_width / 2 / (length - slot_from)

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			across, up = CLAW.radius - x, z - CLAW.root_z
			# Length along the middle line and offset from it, outward from the arc's centre.
			reach = CLAW.radius * np.arctan2(up, across)
			offset = np.hypot(across, up) - CLAW.radius
			share = np.clip(reach / length, 0.0, 1.0)
			half = root + linear * share + square * share**2
			blade = fields.shared(
				np.abs(offset) - half,
				np.maximum(reach - length, -CLAW.root_reach - reach),
				CLAW.tip_edge,
			)
			side = fields.joined(block(x, z), blade, CLAW.fillet)

			narrow, wide = (size / 2 for size in CLAW.widths)
			width = narrow + (wide - narrow) * share * share * (3.0 - 2.0 * share)
			# The block keeps its own edge, which runs into the claw's along the root.
			rise = fields.eased(z, start=CLAW.root_z - BLOCK.edge, end=CLAW.root_z + 1.0)
			claw_edge = np.minimum(CLAW.edge, half * CLAW.edge_share)
			edge = BLOCK.edge + (claw_edge - BLOCK.edge) * rise
			forked = fields.shared(side, np.abs(y) - width, edge)

			slot = np.sqrt(y**2 + CLAW.slot_bottom**2) - CLAW.slot_bottom - slot_slope * (reach - slot_from)
			return fields.cut(forked, slot, CLAW.slot_edge)

		return distance

	def _poll(self) -> Field:
		"""Neck, flare and poll with its crowned face, turned about the Z axis."""
		fields = self.geometry.fields
		lip = POLL.face + POLL.chamfer
		profile = fields.outline(
			[
				(-POLL.inner, POLL.neck_top, POLL.edge),
				(POLL.neck_radius, POLL.neck_top, POLL.edge),
				(POLL.neck_radius, POLL.neck_bottom, POLL.fillet),
				(POLL.radius, POLL.poll_top, POLL.fillet),
				(POLL.radius, lip, POLL.edge),
				(POLL.radius - POLL.chamfer, POLL.face, POLL.edge),
				(-POLL.inner, POLL.face, POLL.edge),
			]
		)

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			turned = profile(np.hypot(x, y), z)
			crown = np.sqrt(x**2 + y**2 + (z - POLL.face - POLL.crown_radius) ** 2) - POLL.crown_radius
			return fields.shared(turned, crown, POLL.edge)

		return distance
