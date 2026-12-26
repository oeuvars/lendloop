"""World and softboxes."""

from __future__ import annotations

from dataclasses import replace
from math import cos, radians, sin

import bpy
from mathutils import Quaternion, Vector

from node_graph import NodeGraph

from .constants import RIGS, WORLD
from .types import Panel


class Rig:
	"""Places the lights around a target and colours the surroundings."""

	def light(
		self,
		target: Vector,
		*,
		preset: str,
		azimuth_deg: float,
		gains: tuple[tuple[str, float], ...],
		links: tuple[tuple[str, tuple[str, ...]], ...],
		parts: list[bpy.types.Object],
	) -> None:
		if preset not in RIGS:
			raise ValueError(f"No rig named {preset}")
		rig = RIGS[preset]
		adjusted = len(gains) + len(links)
		if rig.max_adjustments is not None and adjusted > rig.max_adjustments:
			raise ValueError(
				f"A shot on the {preset} rig may adjust {rig.max_adjustments} values with gains and links, "
				f"not {adjusted}"
			)
		factors = dict(gains)
		unknown = factors.keys() - {panel.name for panel in rig.panels}
		if unknown:
			raise ValueError(f"No panel named {', '.join(sorted(unknown))} in the {preset} rig")
		self._world()
		for panel in rig.panels:
			if panel.on_request and panel.name not in factors:
				continue
			radiance = panel.radiance * factors.get(panel.name, 1.0)
			softbox = self._panel(replace(panel, radiance=radiance), target, azimuth_deg)
			if panel.name in dict(links):
				self._link(softbox, [part for part in parts if part.name.startswith(dict(links)[panel.name])])
			elif panel.finishes:
				names = {finish.value for finish in panel.finishes}
				# An empty list of receivers lights every part, so a panel with nothing to light gets only itself.
				self._link(softbox, [part for part in parts if part.get("finish") in names] or [softbox])

	def _link(self, softbox: bpy.types.Object, parts: list[bpy.types.Object]) -> None:
		"""Leaves a softbox lighting only the given parts."""
		receivers = bpy.data.collections.new(softbox.name)
		for part in parts:
			receivers.objects.link(part)
		softbox.light_linking.receiver_collection = receivers

	def _panel(self, panel: Panel, target: Vector, rig_azimuth_deg: float) -> bpy.types.Object:
		azimuth = radians(rig_azimuth_deg + panel.azimuth_deg)
		elevation = radians(panel.elevation_deg)
		outward = Vector((-sin(azimuth) * cos(elevation), -cos(azimuth) * cos(elevation), sin(elevation)))

		x, y = panel.width / 2, panel.height / 2
		mesh = bpy.data.meshes.new(panel.name)
		mesh.from_pydata([(-x, -y, 0.0), (x, -y, 0.0), (x, y, 0.0), (-x, y, 0.0)], [], [(0, 1, 2, 3)])
		mesh.materials.append(self._emitter(panel))
		softbox = bpy.data.objects.new(panel.name, mesh)
		softbox.location = target + outward * panel.distance
		facing = (-outward).to_track_quat("Z", "Y")
		if panel.tilt_deg:
			facing = facing @ Quaternion((0.0, 0.0, 1.0), radians(panel.tilt_deg))
		softbox.rotation_euler = facing.to_euler()
		softbox.visible_camera = False
		softbox.visible_shadow = False
		softbox.visible_diffuse = panel.diffuse
		softbox.visible_glossy = panel.glossy
		softbox.visible_transmission = panel.glossy
		bpy.context.scene.collection.objects.link(softbox)
		return softbox

	def _emitter(self, panel: Panel) -> bpy.types.Material:
		"""Emission with a gradient up the panel and soft edges."""
		material = bpy.data.materials.new(panel.name)
		if material.node_tree is None:
			material.use_nodes = True
		graph = NodeGraph(material.node_tree)
		coordinates = graph.node("ShaderNodeTexCoord")
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Object")})

		def edge(axis: str, half: float) -> bpy.types.NodeSocket:
			distance = graph.node("ShaderNodeMath", {0: graph.output(axes, axis)}, operation="ABSOLUTE")
			fade = graph.node(
				"ShaderNodeMapRange",
				{
					"Value": graph.output(distance, "Value"),
					"From Min": half * (1.0 - panel.feather),
					"From Max": half,
					"To Min": 1.0,
					"To Max": 0.0,
				},
				interpolation_type="SMOOTHSTEP",
			)
			return graph.output(fade, "Result")

		tilt = radians(panel.gradient_deg)
		across = graph.node(
			"ShaderNodeMath", {0: graph.output(axes, "X"), 1: sin(tilt)}, operation="MULTIPLY"
		)
		along = graph.node(
			"ShaderNodeMath",
			{0: graph.output(axes, "Y"), 1: cos(tilt), 2: graph.output(across, "Value")},
			operation="MULTIPLY_ADD",
		)
		reach = abs(panel.width / 2 * sin(tilt)) + abs(panel.height / 2 * cos(tilt))
		gradient = graph.node(
			"ShaderNodeMapRange",
			{
				"Value": graph.output(along, "Value"),
				"From Min": -reach,
				"From Max": reach,
				"To Min": panel.falloff,
				"To Max": 1.0,
			},
		)
		edges = graph.node(
			"ShaderNodeMath",
			{0: edge("X", panel.width / 2), 1: edge("Y", panel.height / 2)},
			operation="MULTIPLY",
		)
		shaped = graph.node(
			"ShaderNodeMath",
			{0: graph.output(edges, "Value"), 1: graph.output(gradient, "Result")},
			operation="MULTIPLY",
		)
		strength = graph.node(
			"ShaderNodeMath",
			{0: graph.output(shaped, "Value"), 1: panel.radiance},
			operation="MULTIPLY",
		)
		emission = graph.node(
			"ShaderNodeEmission",
			{"Color": (1.0, 1.0, 1.0, 1.0), "Strength": graph.output(strength, "Value")},
		)
		graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(emission, "Emission")})
		return material

	def _world(self) -> None:
		world = bpy.data.worlds.new("studio")
		bpy.context.scene.world = world
		if world.node_tree is None:
			world.use_nodes = True
		graph = NodeGraph(world.node_tree)
		coordinates = graph.node("ShaderNodeTexCoord")
		axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coordinates, "Generated")})
		height = graph.node(
			"ShaderNodeMapRange",
			{"Value": graph.output(axes, "Z"), "From Min": -1.0, "From Max": 1.0, "To Min": 0.0, "To Max": 1.0},
		)
		ramp = graph.node("ShaderNodeValToRGB", {"Factor": graph.output(height, "Result")})
		elements = ramp.color_ramp.elements
		while len(elements) < len(WORLD.stops):
			elements.new(1.0)
		for element, (position, color) in zip(elements, WORLD.stops):
			element.position = position
			element.color = (*color, 1.0)
		sweep = graph.node(
			"ShaderNodeBackground",
			{"Color": graph.output(ramp, "Color"), "Strength": WORLD.strength},
		)
		surface = graph.output(sweep, "Background")
		graph.node("ShaderNodeOutputWorld", {"Surface": surface})
