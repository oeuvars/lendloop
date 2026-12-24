"""Small helper for building shader node trees."""

from __future__ import annotations

import bpy


class NodeGraph:
	"""Builds a node tree and resolves sockets whose names differ between Blender versions."""

	def __init__(self, tree: bpy.types.NodeTree) -> None:
		self.tree = tree
		self.tree.nodes.clear()

	def node(self, kind: str, inputs: dict | None = None, **attributes) -> bpy.types.Node:
		"""Adds a node. An input value that is a socket is linked, anything else is assigned."""
		node = self.tree.nodes.new(kind)
		for name, value in attributes.items():
			setattr(node, name, value)
		for key, value in (inputs or {}).items():
			target = node.inputs[key] if isinstance(key, int) else self._find(node.inputs, key)
			if isinstance(value, bpy.types.NodeSocket):
				self.tree.links.new(value, target)
			else:
				target.default_value = value
		return node

	def output(self, node: bpy.types.Node, name: str) -> bpy.types.NodeSocket:
		return self._find(node.outputs, name)

	def _find(self, sockets, name: str) -> bpy.types.NodeSocket:
		# Blender 5 renamed "Fac" to "Factor" on several nodes.
		aliases = ("Factor", "Fac") if name in ("Factor", "Fac") else (name,)
		for alias in aliases:
			for socket in sockets:
				if socket.name == alias or socket.identifier == alias:
					return socket
		available = ", ".join(socket.name for socket in sockets)
		raise KeyError(f"No socket named {name!r}. Available: {available}")
