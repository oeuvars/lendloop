"""Electric pressure washer with a round patio head."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import GrilleSpec
from geometry import Geometry
from geometry.skins import Skin

from .body_form import BodyForm
from .bristles import Bristles
from .constants import PRESSURE_WASHER_SHOTS, PART_SEAM, VENTS
from .foot import Foot
from .gauge import Gauge
from .gun import Gun
from .handle import Handle
from .hose import Hose
from .knob import Knob
from .lance import Lance
from .moulding import Moulding
from .patio_head import PatioHead
from .rating import Rating
from .wheels import Wheels


class PressureWasher:
	"""Owns the parts and builds them from the floor up."""

	shots = PRESSURE_WASHER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		self._form = BodyForm(geometry)
		skin = Skin(self._form.field(), self._form.bounds)
		self._skin = skin
		self._fittings = Fittings(geometry)
		columns, rows = VENTS.count
		places = geometry.perforations.grid(VENTS.center, pitch=VENTS.pitch, columns=columns, rows=rows)
		grille = GrilleSpec(centers=tuple(places), radius=VENTS.radius, gap=PART_SEAM.gap, floor=VENTS.floor)
		self._grille = grille
		self._moulding = Moulding(geometry, self._form, self._fittings, grille=grille)
		self._knob = Knob(geometry, skin)
		self._gauge = Gauge(geometry, skin)
		self._rating = Rating(geometry, skin)
		self._foot = Foot(geometry)
		self._wheels = Wheels(geometry)
		self._handle = Handle(geometry)
		self._hose = Hose(geometry)
		self._lance = Lance(geometry)
		self._gun = Gun(geometry)
		self._head = PatioHead(geometry)
		self._bristles = Bristles(geometry)

	def build(self) -> None:
		body = self._form.field()
		self._moulding.build()
		self._fittings.grille(self._grille, skin=self._skin)
		self._knob.build()
		self._gauge.build()
		self._rating.build()
		self._foot.build()
		self._wheels.build()
		self._handle.build(body=body)
		self._lance.build(collar=self._gun.collar)
		self._gun.build()
		self._hose.build(grip=self._gun.outlet)
		self._head.build()
		self._bristles.build()
