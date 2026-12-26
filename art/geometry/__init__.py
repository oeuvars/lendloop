"""Reusable builders for hard surface product models."""

from __future__ import annotations

import bpy

from materials import Materials
from materials.types import Falloff, Finish

from .bends import Bends
from .engravings import Engravings
from .fields import Fields
from .helix import Helix
from .lathe import Lathes
from .lettering import Lettering
from .lofts import Lofts
from .paths import Paths
from .perforations import Perforations
from .sheets import Sheets
from .slicing import Slicer
from .slab import Slabs
from .solids import Solids
from .sliders import Sliders
from .surface import Surface
from .sweeps import Sweeps


class Geometry:
	"""Owns the builders and turns their surfaces into objects under one root.

	Every mesh is built in the root's coordinates, so moving the root moves the
	whole model and object space textures stay attached.
	"""

	def __init__(self, materials: Materials, *, font_path: str | None = None) -> None:
		self.materials = materials
		self.paths = Paths()
		self.slabs = Slabs()
		self.lofts = Lofts()
		self.sliders = Sliders(self.paths, self.slabs)
		self.lathes = Lathes()
		self.slicer = Slicer()
		self.sheets = Sheets(self.slicer)
		self.perforations = Perforations(self.sheets)
		self.lettering = Lettering(self.sheets, font_path)
		self.engravings = Engravings(self.sheets, self.lettering)
		self.helix = Helix()
		self.fields = Fields()
		self.solids = Solids()
		self.sweeps = Sweeps()
		self.bends = Bends()
		self.objects: list[bpy.types.Object] = []
		self.root = bpy.data.objects.new("model", None)
		bpy.context.scene.collection.objects.link(self.root)

	def add(self, name: str, surface: Surface, finish: Finish, *, falloff: Falloff | None = None) -> bpy.types.Object:
		mesh = surface.to_mesh(name)
		mesh.materials.append(self.materials.finish(finish, falloff))
		part = bpy.data.objects.new(name, mesh)
		bpy.context.scene.collection.objects.link(part)
		part.parent = self.root
		part["finish"] = finish.value
		self.objects.append(part)
		return part
