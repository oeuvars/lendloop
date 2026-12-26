"""Stand mixer with its bowl and the whisk, the paddle and the dough hook."""

from __future__ import annotations

from fittings import Fittings
from fittings.types import GrilleSpec
from geometry import Geometry
from geometry.skins import Skin

from .body_form import BodyForm
from .bowl import Bowl
from .cap import Cap
from .constants import STAND_MIXER_SHOTS, PART_SEAM, VENTS
from .feet import Feet
from .hook import Hook
from .hub import Hub
from .knob import Knob
from .moulding import Moulding
from .paddle import Paddle
from .rail import Rail
from .stem import Stem
from .whisk import Whisk


class StandMixer:
	"""Owns the parts and builds them from the table up."""

	shots = STAND_MIXER_SHOTS

	def __init__(self, geometry: Geometry) -> None:
		form = BodyForm(geometry)
		skin = Skin(form.field(), form.bounds)
		fittings = Fittings(geometry)
		columns, rows = VENTS.count
		places = geometry.perforations.grid(VENTS.center, pitch=VENTS.pitch, columns=columns, rows=rows)
		grille = GrilleSpec(centers=tuple(places), radius=VENTS.radius, gap=PART_SEAM.gap, floor=VENTS.floor)
		cap = Cap(geometry, skin)
		stem = Stem(geometry)
		self._feet = Feet(geometry, form.base)
		self._moulding = Moulding(geometry, form, fittings, cap, grille=grille)
		self._fittings = fittings
		self._skin = skin
		self._grille = grille
		self._knob = Knob(geometry, skin)
		self._cap = cap
		self._hub = Hub(geometry)
		self._bowl = Bowl(geometry)
		self._rail = Rail(geometry)
		self._whisk = Whisk(geometry, stem)
		self._paddle = Paddle(geometry, stem)
		self._hook = Hook(geometry, stem)

	def build(self) -> None:
		self._feet.build()
		self._moulding.build()
		self._fittings.grille(self._grille, skin=self._skin)
		self._knob.build()
		self._cap.build()
		self._hub.build()
		self._bowl.build()
		self._rail.build()
		self._whisk.build()
		self._paddle.build()
		self._hook.build()
