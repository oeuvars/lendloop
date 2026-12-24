"""Reusable builders for hard surface product models."""

from __future__ import annotations

import bpy

from materials import Materials
from materials.types import Falloff, Finish

from .hardware import Hardware
from .helix import Helix
from .lathe import Lathes
from .lettering import Lettering
from .loft import Lofts
from .paths import Paths
from .slab import Slabs
from .surface import Surface


class Geometry:
	"""Owns the builders and turns their surfaces into objects under one root.

	Every mesh is built in the root's coordinates, so moving the root moves the
	whole model and object space textures stay attached.
	"""

	def __init__(self, materials: Materials, *, font_path: str | None = None) -> None:
		self.materials = materials
		self.paths = Paths()
		self.slabs = Slabs()
		self.lathes = Lathes()
		self.lofts = Lofts(self.paths)
		self.lettering = Lettering(font_path)
		self.hardware = Hardware(self.paths, self.slabs, self.lathes)
		self.helix = Helix()
		self.objects: list[bpy.types.Object] = []
		self.root = bpy.data.objects.new("model", None)
		bpy.context.scene.collection.objects.link(self.root)

	def add(self, name: str, surface: Surface, finish: Finish, *, falloff: Falloff | None = None) -> bpy.types.Object:
		mesh = surface.to_mesh(name)
		mesh.materials.append(self.materials.finish(finish, falloff))
		part = bpy.data.objects.new(name, mesh)
		bpy.context.scene.collection.objects.link(part)
		part.parent = self.root
		self.objects.append(part)
		return part
