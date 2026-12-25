"""Principled BSDF finishes shared by all tools."""

from __future__ import annotations

import bpy

from node_graph import NodeGraph

from .constants import FINISHES, GRAIN
from .types import Falloff, Finish, FinishSpec


class Materials:
	"""Creates each finish once. In clay mode every request returns the clay finish."""

	def __init__(self, *, clay: bool = False) -> None:
		self.clay = clay
		self._cache: dict[tuple[Finish, Falloff | None], bpy.types.Material] = {}

	def finish(self, finish: Finish, falloff: Falloff | None = None) -> bpy.types.Material:
		"""falloff paints a light gradient into the finish."""
		key = (Finish.CLAY, None) if self.clay else (finish, falloff)
		if key not in self._cache:
			self._cache[key] = self._make(key[0].value, FINISHES[key[0]], key[1])
		return self._cache[key]

	def _make(self, name: str, spec: FinishSpec, falloff: Falloff | None) -> bpy.types.Material:
		material = bpy.data.materials.new(name)
		if material.node_tree is None:
			material.use_nodes = True
		graph = NodeGraph(material.node_tree)
		if spec.pane_ior > 0:
			self._pane(graph, spec)
			return material
		inputs = {
			"Base Color": (*spec.color, 1.0),
			"Metallic": spec.metallic,
			"Roughness": spec.roughness,
			"Specular IOR Level": spec.specular,
		}
		coordinates = graph.node("ShaderNodeTexCoord")
		position = graph.output(coordinates, "Object")
		if falloff is not None:
			inputs["Base Color"] = self._painted(graph, spec, falloff, coordinates)
		elif spec.gradient:
			inputs["Base Color"] = self._graded(graph, spec, coordinates)

		grain = None
		if spec.grain_scale > 0:
			noise = graph.node("ShaderNodeTexNoise", {"Vector": position, "Scale": spec.grain_scale, "Detail": GRAIN.grain_detail})
			grain = graph.output(noise, "Factor")

		roughness = self._roughness(graph, spec, position, grain)
		if roughness is not None:
			inputs["Roughness"] = roughness

		if grain is not None and spec.grain_depth > 0:
			bump = graph.node(
				"ShaderNodeBump",
				{"Height": grain, "Distance": spec.grain_depth, "Strength": GRAIN.bump_strength},
			)
			inputs["Normal"] = graph.output(bump, "Normal")

		if spec.emission > 0:
			inputs["Emission Color"] = (*spec.color, 1.0)
			inputs["Emission Strength"] = spec.emission

		shader = graph.node("ShaderNodeBsdfPrincipled", inputs)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
		return material

	def _pane(self, graph: NodeGraph, spec: FinishSpec) -> None:
		"""Clear sheet without refraction, mixed from see through and reflection.

		It lets light and the camera straight through, so what is behind it stays
		lit and keeps the render opaque over a transparent film.
		"""
		fresnel = graph.node("ShaderNodeFresnel", {"IOR": spec.pane_ior})
		surface = graph.node("ShaderNodeNewGeometry")
		# A ray leaving through the far side would reflect totally at grazing angles.
		front = self._math(graph, "SUBTRACT", 1.0, graph.output(surface, "Backfacing"))
		share = self._math(graph, "MULTIPLY", graph.output(fresnel, "Fac"), front)
		through = graph.node("ShaderNodeBsdfTransparent", {"Color": (*spec.color, 1.0)})
		gloss = graph.node("ShaderNodeBsdfGlossy", {"Color": (1.0, 1.0, 1.0, 1.0), "Roughness": spec.roughness})
		mix = graph.node(
			"ShaderNodeMixShader",
			{0: share, 1: graph.output(through, "BSDF"), 2: graph.output(gloss, "BSDF")},
		)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(mix, "Shader")})

	def _graded(self, graph: NodeGraph, spec: FinishSpec, coordinates):
		"""A grey that rises from the dim corner of the object's bounds to the bright one."""
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Generated")})
		rise = self._math(graph, "SUBTRACT", graph.output(axes, "Z"), graph.output(axes, "X"))
		value = self._ranged(graph, rise, GRAIN.gradient_span, spec.gradient, interpolation="SMOOTHSTEP")
		scaled = graph.node("ShaderNodeVectorMath", {"Vector": (1.0, 1.0, 1.0), "Scale": value}, operation="SCALE")
		return graph.output(scaled, "Vector")

	def _painted(self, graph: NodeGraph, spec: FinishSpec, falloff: Falloff, coordinates):
		"""The finish tint scaled by the painted falloff."""
		peak = max(spec.color)
		tint = tuple(channel / peak for channel in spec.color)
		value = self._reflectance(graph, falloff, coordinates)
		scaled = graph.node("ShaderNodeVectorMath", {"Vector": tint, "Scale": value}, operation="SCALE")
		return graph.output(scaled, "Vector")

	def _reflectance(self, graph: NodeGraph, falloff: Falloff, coordinates):
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Object")})
		x = graph.output(axes, "X")
		(bright_x, bright_z), (dim_x, dim_z) = falloff.bright, falloff.dim
		across = self._ranged(graph, x, (bright_x, dim_x), (0.0, 0.5))
		down = self._ranged(graph, graph.output(axes, "Z"), (bright_z, dim_z), (0.0, 0.5))

		ramp = graph.node("ShaderNodeValToRGB", {"Factor": self._math(graph, "ADD", across, down)})
		elements = ramp.color_ramp.elements
		for element, (_, level) in zip(elements, (falloff.stops[0], falloff.stops[-1])):
			element.color = (level, level, level, 1.0)
		for position, level in falloff.stops[1:-1]:
			elements.new(position).color = (level, level, level, 1.0)
		value = graph.output(ramp, "Color")

		normal = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Normal")})
		for direction, level in ((1.0, falloff.crest), (-1.0, falloff.trough)):
			rise = self._math(graph, "MULTIPLY", graph.output(normal, "Z"), direction)
			weight = self._ranged(graph, rise, GRAIN.edge_roll, (0.0, 1.0), interpolation="SMOOTHSTEP")
			difference = self._math(graph, "SUBTRACT", level, value)
			value = self._math(graph, "MULTIPLY_ADD", difference, weight, value)
		return value

	def _math(self, graph: NodeGraph, operation: str, *values):
		node = graph.node("ShaderNodeMath", dict(enumerate(values)), operation=operation)
		return graph.output(node, "Value")

	def _ranged(
		self,
		graph: NodeGraph,
		value,
		source: tuple[float, float],
		target: tuple[float, float],
		*,
		interpolation: str = "LINEAR",
	):
		"""Maps value from the source range to the target range and clamps it there."""
		node = graph.node(
			"ShaderNodeMapRange",
			{"Value": value, "From Min": source[0], "From Max": source[1], "To Min": target[0], "To Max": target[1]},
			interpolation_type=interpolation,
		)
		return graph.output(node, "Result")

	def _roughness(self, graph: NodeGraph, spec: FinishSpec, position, grain):
		"""Adds grain and cloud variation around the mean roughness."""
		value = None
		base = spec.roughness
		if grain is not None and spec.grain_roughness > 0:
			fine = graph.node(
				"ShaderNodeMath",
				{0: grain, 1: 2.0 * spec.grain_roughness, 2: base - spec.grain_roughness},
				operation="MULTIPLY_ADD",
			)
			value = graph.output(fine, "Value")
		if spec.cloud_roughness > 0:
			cloud = graph.node("ShaderNodeTexNoise", {"Vector": position, "Scale": GRAIN.cloud_scale, "Detail": GRAIN.cloud_detail})
			offset = graph.node(
				"ShaderNodeMath",
				{0: graph.output(cloud, "Factor"), 1: 2.0 * spec.cloud_roughness, 2: -spec.cloud_roughness},
				operation="MULTIPLY_ADD",
			)
			total = graph.node(
				"ShaderNodeMath",
				{0: graph.output(offset, "Value"), 1: value if value is not None else base},
				operation="ADD",
			)
			value = graph.output(total, "Value")
		return value
