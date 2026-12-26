"""Parts that several tools share."""

from __future__ import annotations

from geometry import Geometry
from geometry.skins import Skin
from geometry.types import Field

from .battery import Battery
from .coil import Coil
from .grille import Grille
from .grip import Grip
from .knob import Knob
from .lead import Lead
from .rivet import Rivet
from .screw import Screw
from .shoe import Shoe
from .trigger import Trigger
from .types import (
	BatterySpec,
	CoilSpec,
	GrilleSpec,
	GripSpec,
	KnobSpec,
	LeadRun,
	RivetSpec,
	ScrewSpec,
	ShoeSpec,
	TriggerSpec,
	WheelSpec,
)
from .wheel import Wheel


class Fittings:
	"""Owns the shared parts and builds them where a tool asks for them."""

	def __init__(self, geometry: Geometry) -> None:
		self._lead = Lead(geometry)
		self._wheel = Wheel(geometry)
		self._trigger = Trigger(geometry)
		self._grip = Grip(geometry)
		self._knob = Knob(geometry)
		self._rivet = Rivet(geometry)
		self._screw = Screw(geometry)
		self._shoe = Shoe(geometry)
		self._battery = Battery(geometry)
		self._coil = Coil()
		self._grille = Grille(geometry)

	def grille(self, spec: GrilleSpec, *, skin: Skin) -> None:
		"""The dark floors of a dot grille on a flank, one part named vent-floors."""
		self._grille.build(spec, skin=skin)

	def grille_holes(self, spec: GrilleSpec) -> Field:
		"""The field that a moulding cuts the holes of a grille with, as it cuts its seams."""
		return self._grille.holes(spec)

	def grille_bed(self, spec: GrilleSpec) -> Field:
		"""Negative behind a grille, where no floor of a seam may lie."""
		return self._grille.bed(spec)

	def coil(self, spec: CoilSpec) -> list[tuple[float, float, float]]:
		"""The line of a lead or a hose in a neat bundle, to run a lead through or to sweep a hose along."""
		return self._coil.line(spec)

	def lead(self, run: LeadRun) -> None:
		"""A mains lead with its plug. Its parts are named with the prefix lead."""
		self._lead.build(run)

	def grip(self, spec: GripSpec) -> None:
		"""A black grip with ring grooves, one part with the name of its spec."""
		self._grip.build(spec)

	def knob(self, spec: KnobSpec) -> None:
		"""An orange knob with hollows for the fingers, one part with the name of its spec."""
		self._knob.build(spec)

	def rivet(self, spec: RivetSpec) -> None:
		"""A plain steel button head, one part with the name of its spec."""
		self._rivet.build(spec)

	def screw(self, spec: ScrewSpec) -> None:
		"""A steel button head screw with a hexagonal recess, one part with the name of its spec."""
		self._screw.build(spec)

	def shoe(self, spec: ShoeSpec) -> None:
		"""The pressed aluminium shoe of a saw, one part named shoe."""
		self._shoe.build(spec)

	def battery(self, spec: BatterySpec) -> None:
		"""The 18 V block of the cordless tools. Its parts are named with the prefix battery."""
		self._battery.build(spec)

	def wheel(self, spec: WheelSpec) -> None:
		"""A wheel on its axle. Its parts are named with its own name as their prefix."""
		self._wheel.build(spec)

	def trigger(self, spec: TriggerSpec, *, bar: Field) -> None:
		"""An orange trigger under a bar that runs along X. Its parts are named with the prefix trigger."""
		self._trigger.build(spec, bar=bar)
