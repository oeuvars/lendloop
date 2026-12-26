"""Principled BSDF finishes shared by all tools."""

from __future__ import annotations

from math import radians, tan, tau

import bpy

from node_graph import NodeGraph

from .constants import FINISHES, GRAIN
from .types import BrushedSpec, Falloff, Finish, FinishSpec, TankSpec, WoodSpec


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
		if isinstance(spec, TankSpec):
			self._tank(graph, spec)
			return material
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

		if isinstance(spec, BrushedSpec):
			self._brushed(graph, spec, coordinates, inputs)
		if isinstance(spec, WoodSpec):
			self._wooded(graph, spec, coordinates, inputs)

		shader = graph.node("ShaderNodeBsdfPrincipled", inputs)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
		return material

	def _brushed(self, graph: NodeGraph, spec: BrushedSpec, coordinates, inputs: dict) -> None:
		"""Stretches the highlights across a brushing that runs round the upright axis and adds its lines.

		A line lies where the height and the distance from the axis stay the same, so
		it runs round every part that was turned about that axis.
		"""
		place = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Object")})
		share = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Generated")})
		# Generated coordinates run from 0 to 1 across the bounds, so the axis stands at a half.
		from_axis = [self._math(graph, "SUBTRACT", graph.output(share, axis), 0.5) for axis in ("X", "Y")]
		squares = [self._math(graph, "MULTIPLY", value, value) for value in from_axis]
		reach = self._math(graph, "SQRT", self._math(graph, "ADD", *squares))
		inputs["Base Color"] = self._banded(graph, spec, from_axis)
		across = self._math(graph, "MULTIPLY_ADD", reach, spec.line_reach, graph.output(place, "Z"))
		points = graph.node(
			"ShaderNodeCombineXYZ",
			{
				"X": self._math(graph, "MULTIPLY", graph.output(place, "X"), spec.streak_frequency),
				"Y": self._math(graph, "MULTIPLY", graph.output(place, "Y"), spec.streak_frequency),
				"Z": self._math(graph, "MULTIPLY", across, spec.line_frequency),
			},
		)
		noise = graph.node(
			"ShaderNodeTexNoise",
			{"Vector": graph.output(points, "Vector"), "Scale": 1.0, "Detail": spec.line_detail},
		)
		lines = graph.output(noise, "Factor")
		swing = self._math(graph, "MULTIPLY_ADD", lines, 2.0 * spec.line_roughness, -spec.line_roughness)
		inputs["Roughness"] = self._math(graph, "ADD", swing, inputs["Roughness"])
		bump = graph.node(
			"ShaderNodeBump",
			{"Height": lines, "Distance": spec.line_depth, "Strength": GRAIN.bump_strength},
		)
		inputs["Normal"] = graph.output(bump, "Normal")
		tangent = graph.node("ShaderNodeTangent", direction_type="RADIAL", axis="Z")
		inputs["Tangent"] = graph.output(tangent, "Tangent")
		inputs["Anisotropic"] = spec.anisotropy
		inputs["Anisotropic Rotation"] = spec.anisotropy_turn

	def _banded(self, graph: NodeGraph, spec: BrushedSpec, from_axis: list):
		"""The base colour in soft bands that run upright round the axis."""
		x, y = from_axis
		angle = self._math(graph, "ARCTAN2", y, x)
		ramp = graph.node("ShaderNodeValToRGB", {"Factor": self._math(graph, "MULTIPLY_ADD", angle, 1.0 / tau, 0.5)})
		ramp.color_ramp.interpolation = "EASE"
		elements = ramp.color_ramp.elements
		for element, (_, factor) in zip(elements, (spec.bands[0], spec.bands[-1])):
			element.color = (factor, factor, factor, 1.0)
		for position, factor in spec.bands[1:-1]:
			elements.new(position).color = (factor, factor, factor, 1.0)
		colors = {0: spec.color, 1: graph.output(ramp, "Color")}
		scaled = graph.node("ShaderNodeVectorMath", colors, operation="MULTIPLY")
		return graph.output(scaled, "Vector")

	def _wooded(self, graph: NodeGraph, spec: WoodSpec, coordinates, inputs: dict) -> None:
		"""Growth rings round a tilted axis along the grain, with pores, in the colour, roughness and relief."""
		position = graph.output(coordinates, "Object")
		late = self._ringed(graph, spec, position)

		# Pores are flecks of a noise drawn out along the grain, thickest in the early wood.
		along, across = spec.pore_frequency
		drawn = graph.node("ShaderNodeVectorMath", {0: position, 1: (along, across, across)}, operation="MULTIPLY")
		noise = graph.node(
			"ShaderNodeTexNoise", {"Vector": graph.output(drawn, "Vector"), "Scale": 1.0, "Detail": 0.0}
		)
		fleck = self._ranged(
			graph, graph.output(noise, "Factor"), spec.pore_edges, (0.0, 1.0), interpolation="SMOOTHSTEP"
		)
		thinned = self._ranged(graph, late, (0.0, 1.0), (1.0, spec.late_pores))
		pore = self._math(graph, "MULTIPLY", fleck, thinned)

		colour = self._blended(graph, late, spec.color, spec.late_color)
		inputs["Base Color"] = self._blended(graph, pore, colour, spec.pore_color)
		smoother = self._math(graph, "MULTIPLY", late, spec.late_roughness - spec.roughness)
		inputs["Roughness"] = self._math(graph, "ADD", inputs["Roughness"], smoother)
		bump = graph.node(
			"ShaderNodeBump",
			{"Height": self._math(graph, "SUBTRACT", 1.0, pore), "Distance": spec.pore_depth},
		)
		inputs["Normal"] = graph.output(bump, "Normal")

	def _ringed(self, graph: NodeGraph, spec: WoodSpec, position):
		"""The share of late wood at a position."""
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": position})
		x, y, z = (graph.output(axes, axis) for axis in ("X", "Y", "Z"))
		center_y, center_z = spec.ring_center
		rise = self._math(graph, "MULTIPLY_ADD", x, tan(radians(spec.ring_tilt_deg)), center_z)
		from_y = self._math(graph, "SUBTRACT", y, center_y)
		from_z = self._math(graph, "SUBTRACT", z, rise)
		squares = [self._math(graph, "MULTIPLY", value, value) for value in (from_y, from_z)]
		reach = self._math(graph, "SQRT", self._math(graph, "ADD", *squares))

		amount, along, across = spec.ring_warp
		slow = graph.node("ShaderNodeVectorMath", {0: position, 1: (along, across, across)}, operation="MULTIPLY")
		warp = self._swung(graph, graph.output(slow, "Vector"), amount)
		warped = self._math(graph, "ADD", reach, warp)
		amount, frequency = spec.ring_unevenness
		line = graph.node("ShaderNodeCombineXYZ", {"X": self._math(graph, "MULTIPLY", warped, frequency)})
		uneven = self._swung(graph, graph.output(line, "Vector"), amount)
		share = self._math(
			graph, "FRACT", self._math(graph, "DIVIDE", self._math(graph, "ADD", warped, uneven), spec.ring_spacing)
		)

		ramp = graph.node("ShaderNodeValToRGB", {"Factor": share})
		elements = ramp.color_ramp.elements
		for element, (_, level) in zip(elements, (spec.ring_profile[0], spec.ring_profile[-1])):
			element.color = (level, level, level, 1.0)
		for place, level in spec.ring_profile[1:-1]:
			elements.new(place).color = (level, level, level, 1.0)
		return graph.output(ramp, "Color")

	def _swung(self, graph: NodeGraph, points, amount: float):
		"""A noise over the points that swings around zero, by about amount either way."""
		noise = graph.node("ShaderNodeTexNoise", {"Vector": points, "Scale": 1.0, "Detail": 1.0})
		return self._math(graph, "MULTIPLY_ADD", graph.output(noise, "Factor"), 2.0 * amount, -amount)

	def _blended(self, graph: NodeGraph, share, first, second):
		"""The first colour where share is zero and the second where it is one."""
		difference = graph.node("ShaderNodeVectorMath", {0: second, 1: first}, operation="SUBTRACT")
		blend = graph.node(
			"ShaderNodeVectorMath",
			{0: graph.output(difference, "Vector"), 1: share, 2: first},
			operation="MULTIPLY_ADD",
		)
		return graph.output(blend, "Vector")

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

	def _tank(self, graph: NodeGraph, spec: TankSpec) -> None:
		"""Body and see through mixed by a share that grows where the wall turns away, under a clear shine.

		No ray bends, and the faces turned away from the viewer let everything through.
		"""
		surface = graph.node("ShaderNodeNewGeometry")
		front = self._math(graph, "SUBTRACT", 1.0, graph.output(surface, "Backfacing"))
		weight = graph.node("ShaderNodeLayerWeight", {"Blend": 0.5})
		turned = self._math(graph, "POWER", graph.output(weight, "Facing"), spec.edge_power)
		share = self._math(graph, "MULTIPLY_ADD", turned, spec.edge_body - spec.body, spec.body)
		share = self._math(graph, "MULTIPLY", share, front)
		through = graph.node("ShaderNodeBsdfTransparent", {"Color": (1.0, 1.0, 1.0, 1.0)})
		tone = self._blended(graph, turned, spec.color, spec.rim)
		body = graph.node("ShaderNodeBsdfDiffuse", {"Color": tone})
		wall = graph.node(
			"ShaderNodeMixShader", {0: share, 1: graph.output(through, "BSDF"), 2: graph.output(body, "BSDF")}
		)
		fresnel = graph.node("ShaderNodeFresnel", {"IOR": spec.pane_ior})
		shine = self._math(graph, "MULTIPLY", graph.output(fresnel, "Fac"), front)
		gloss = graph.node("ShaderNodeBsdfGlossy", {"Color": (1.0, 1.0, 1.0, 1.0), "Roughness": spec.roughness})
		mix = graph.node(
			"ShaderNodeMixShader", {0: shine, 1: graph.output(wall, "Shader"), 2: graph.output(gloss, "BSDF")}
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
