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
		inputs = {
			"Base Color": (*spec.color, 1.0),
			"Metallic": spec.metallic,
			"Roughness": spec.roughness,
			"Specular IOR Level": spec.specular,
		}
		coordinates = graph.node("ShaderNodeTexCoord")
		position = graph.output(coordinates, "Object")
		if falloff is not None or spec.streak > 0:
			inputs["Base Color"] = self._color(graph, spec, falloff, coordinates)

		grain = None
		if spec.grain_scale > 0:
			vector = position
			if spec.brushed:
				mapping = graph.node("ShaderNodeMapping", {"Vector": position, "Scale": GRAIN.brush_scale})
				vector = graph.output(mapping, "Vector")
			noise = graph.node("ShaderNodeTexNoise", {"Vector": vector, "Scale": spec.grain_scale, "Detail": 2.0})
			grain = graph.output(noise, "Factor")

		roughness = self._roughness(graph, spec, position, grain)
		if roughness is not None:
			inputs["Roughness"] = roughness

		crowned = self._pillow(graph, spec, position) if spec.pillow else None
		if crowned is not None:
			inputs["Normal"] = crowned

		if grain is not None and spec.grain_depth > 0:
			relief = {"Height": grain, "Distance": spec.grain_depth, "Strength": GRAIN.bump_strength}
			if crowned is not None:
				relief["Normal"] = crowned
			bump = graph.node("ShaderNodeBump", relief)
			inputs["Normal"] = graph.output(bump, "Normal")

		if spec.turned:
			inputs["Anisotropic"] = spec.anisotropy
			inputs["Tangent"] = self._to_world(graph, self._from_center(graph, spec, position, scale=1.0))
		elif spec.anisotropy > 0:
			# The brushing direction follows the object, so it stays put on a turntable.
			tangent = graph.node(
				"ShaderNodeVectorTransform",
				{"Vector": (1.0, 0.0, 0.0)},
				vector_type="VECTOR",
				convert_from="OBJECT",
				convert_to="WORLD",
			)
			inputs["Anisotropic"] = spec.anisotropy
			inputs["Anisotropic Rotation"] = GRAIN.brush_rotation
			inputs["Tangent"] = graph.output(tangent, "Vector")

		if spec.emission > 0:
			inputs["Emission Color"] = (*spec.color, 1.0)
			inputs["Emission Strength"] = spec.emission

		shader = graph.node("ShaderNodeBsdfPrincipled", inputs)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
		return material

	def _color(self, graph: NodeGraph, spec: FinishSpec, falloff: Falloff | None, coordinates):
		"""The finish tint scaled by the painted falloff and the brush streaks."""
		peak = max(spec.color)
		tint = tuple(channel / peak for channel in spec.color)
		value = peak if falloff is None else self._reflectance(graph, falloff, coordinates)
		if spec.streak > 0:
			mapping = graph.node(
				"ShaderNodeMapping", {"Vector": graph.output(coordinates, "Object"), "Scale": GRAIN.brush_scale}
			)
			noise = graph.node(
				"ShaderNodeTexNoise",
				{"Vector": graph.output(mapping, "Vector"), "Scale": GRAIN.streak_scale, "Detail": 2.0},
			)
			swing = self._math(graph, "MULTIPLY_ADD", graph.output(noise, "Factor"), 2.0 * spec.streak, 1.0 - spec.streak)
			value = self._math(graph, "MULTIPLY", swing, value)
		scaled = graph.node("ShaderNodeVectorMath", {"Vector": tint, "Scale": value}, operation="SCALE")
		return graph.output(scaled, "Vector")

	def _reflectance(self, graph: NodeGraph, falloff: Falloff, coordinates):
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Object")})
		x = graph.output(axes, "X")
		(bright_x, bright_z), (dim_x, dim_z) = falloff.bright, falloff.dim
		if falloff.mirrored:
			far = self._math(graph, "GREATER_THAN", graph.output(axes, "Y"), 0.0)
			# The distance from x to its mirror image, applied on the far side only.
			jump = self._math(graph, "MULTIPLY_ADD", x, -2.0, bright_x + dim_x)
			x = self._math(graph, "MULTIPLY_ADD", jump, far, x)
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

	def _from_center(self, graph: NodeGraph, spec: FinishSpec, position, *, scale: float):
		"""Offset from the finish center in X and Z, in object space."""
		offset = graph.node("ShaderNodeVectorMath", {0: position, 1: spec.center}, operation="SUBTRACT")
		flat = graph.node(
			"ShaderNodeVectorMath",
			{0: graph.output(offset, "Vector"), 1: (scale, 0.0, scale)},
			operation="MULTIPLY",
		)
		return graph.output(flat, "Vector")

	def _to_world(self, graph: NodeGraph, vector):
		turned = graph.node(
			"ShaderNodeVectorTransform",
			{"Vector": vector},
			vector_type="VECTOR",
			convert_from="OBJECT",
			convert_to="WORLD",
		)
		return graph.output(turned, "Vector")

	def _pillow(self, graph: NodeGraph, spec: FinishSpec, position):
		"""The surface normal leaned outward, further the farther from the center."""
		lean = self._to_world(graph, self._from_center(graph, spec, position, scale=spec.pillow))
		surface = graph.node("ShaderNodeNewGeometry")
		total = graph.node(
			"ShaderNodeVectorMath", {0: graph.output(surface, "Normal"), 1: lean}, operation="ADD"
		)
		unit = graph.node("ShaderNodeVectorMath", {0: graph.output(total, "Vector")}, operation="NORMALIZE")
		return graph.output(unit, "Vector")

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
			cloud = graph.node("ShaderNodeTexNoise", {"Vector": position, "Scale": GRAIN.cloud_scale, "Detail": 3.0})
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
