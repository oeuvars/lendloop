"""The abrasive sheet and its mineral surface."""

from __future__ import annotations

from math import cos, pi, sin

import bpy
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import PathPoint
from materials.types import Finish
from node_graph import NodeGraph

from .constants import ABRASIVE, PAD


class Abrasive:
	"""A thin strip under the pad that turns up round both ends and onto its top.

	Its finish belongs to the sander alone and is built here.
	"""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		part = self.geometry.add("abrasive-sheet", self._strip(), Finish.MATTE_BLACK)
		if not self.geometry.materials.clay:
			part.data.materials[0] = self._mineral()

	def _path(self) -> list[PathPoint]:
		"""The face against the pad in (x, z), from the rear clamp down and along to the front clamp."""
		radius = PAD.end_radius
		end = PAD.length / 2
		inner = end - ABRASIVE.reach
		rear = [PathPoint(inner, PAD.top, 0.0, 1.0)]
		for center_z, start in ((PAD.top - radius, pi / 2), (PAD.bottom + radius, 0.0)):
			for step in range(ABRASIVE.bend_segments + 1):
				angle = start - pi / 2 * step / ABRASIVE.bend_segments
				rear.append(
					PathPoint(end - radius + radius * cos(angle), center_z + radius * sin(angle), cos(angle), sin(angle))
				)
		front = [PathPoint(-point.x, point.y, -point.nx, point.ny) for point in reversed(rear)]
		return rear + front

	def _strip(self) -> Surface:
		"""The path given its thickness and extruded across."""
		surface = Surface()
		path = self._path()
		half = ABRASIVE.width / 2

		def band(offsets: tuple[float, float], sides: tuple[float, float], normal) -> None:
			rows = [
				[
					surface.vertex(
						Vector((point.x + point.nx * offset, side, point.y + point.ny * offset)), normal(point)
					)
					for point in path
				]
				for offset, side in zip(offsets, sides)
			]
			surface.bridge(rows[0], rows[1], closed=False)

		outer = ABRASIVE.thickness
		band((outer, outer), (-half, half), lambda point: Vector((point.nx, 0.0, point.ny)))
		band((0.0, 0.0), (-half, half), lambda point: Vector((-point.nx, 0.0, -point.ny)))
		band((0.0, outer), (-half, -half), lambda point: Vector((0.0, -1.0, 0.0)))
		band((0.0, outer), (half, half), lambda point: Vector((0.0, 1.0, 0.0)))
		return surface

	def _mineral(self) -> bpy.types.Material:
		"""Grains of different lightness, each a small raised cell."""
		material = bpy.data.materials.new("abrasive")
		if material.node_tree is None:
			material.use_nodes = True
		graph = NodeGraph(material.node_tree)
		position = graph.output(graph.node("ShaderNodeTexCoord"), "Object")
		grain = graph.node("ShaderNodeTexVoronoi", {"Vector": position, "Scale": ABRASIVE.grain_scale})
		level = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(grain, "Color")})
		low, high = ABRASIVE.grain_shares
		share = graph.node(
			"ShaderNodeMapRange", {"Value": graph.output(level, "X"), "To Min": low, "To Max": high}
		)
		color = graph.node(
			"ShaderNodeVectorMath",
			{"Vector": ABRASIVE.color, "Scale": graph.output(share, "Result")},
			operation="SCALE",
		)
		bump = graph.node(
			"ShaderNodeBump",
			{"Height": graph.output(grain, "Distance"), "Distance": ABRASIVE.grain_depth},
			invert=True,
		)
		shader = graph.node(
			"ShaderNodeBsdfPrincipled",
			{
				"Base Color": graph.output(color, "Vector"),
				"Roughness": ABRASIVE.roughness,
				"Specular IOR Level": ABRASIVE.specular,
				"Normal": graph.output(bump, "Normal"),
			},
		)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
		return material
