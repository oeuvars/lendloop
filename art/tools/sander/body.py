"""The off-white motor housing and its front panel with the grille."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, Pocket
from materials.types import Finish

from .constants import BODY, FACE, GRILLE


class Body:
	"""A long box whose flat front is a separate panel, so that holes and windows can be cut into it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._up = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
		#: Panel axes: u reads rightward, v is up and w leaves the front face.
		self._front = Frame(Vector((0, BODY.front, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))

	def build(self, *, top: Surface, windows: list[Pocket]) -> None:
		"""top closes the housing and windows are cut into the front face beside the grille."""
		self._shell(top)
		self._panel(windows)

	def _shell(self, top: Surface) -> None:
		"""Sides, edges and top, everything but the flat of the front face."""
		surface = self.geometry.slabs.build(
			self._up,
			self.geometry.paths.box((0.0, 0.0), (BODY.length, BODY.width), BODY.corner),
			span=(BODY.base, BODY.top),
			bevel=(BODY.bottom_edge, BODY.top_edge),
		)
		surface.faces = [face for face in surface.faces if not self._is_replaced(surface, face)]
		surface.merge(top)
		self.geometry.add("body", surface, Finish.OFF_WHITE_PLASTIC)

	def _is_replaced(self, surface: Surface, face: list[int]) -> bool:
		"""Whether the panel or the top surface takes the place of a face of the plain box."""
		corners = [surface.vertices[index] for index in face]
		on_front = all(abs(corner.y - BODY.front) < BODY.plane_slack for corner in corners)
		on_top = all(abs(corner.z - BODY.top) < BODY.plane_slack for corner in corners)
		return on_front or on_top

	def _panel(self, windows: list[Pocket]) -> None:
		paths = self.geometry.paths
		corner, edge = BODY.panel_edges
		low, high = BODY.base + BODY.bottom_edge, BODY.top - BODY.top_edge
		holes = [
			Pocket(
				paths.circle(center, GRILLE.radius, segments=GRILLE.segments),
				depth=GRILLE.depth,
				lip=GRILLE.lip,
			)
			for center in self.geometry.perforations.grid(
				(FACE.grille_x, FACE.center_z), pitch=GRILLE.pitch, columns=GRILLE.columns, rows=GRILLE.rows
			)
		]
		panel = self.geometry.add(
			"front-panel",
			self.geometry.slabs.build(
				self._front,
				paths.box((0.0, (low + high) / 2), (BODY.length - 2 * BODY.corner, high - low), corner),
				span=(-BODY.panel_depth, 0.0),
				bevel=edge,
				end_pockets=holes + windows,
			),
			Finish.OFF_WHITE_PLASTIC,
		)
		# Everything below the rounded rims is dark inside.
		panel.data.materials.append(self.geometry.materials.finish(Finish.MATTE_BLACK))
		for polygon in panel.data.polygons:
			if polygon.center.y > BODY.front + GRILLE.lip * BODY.dark_from:
				polygon.material_index = 1
