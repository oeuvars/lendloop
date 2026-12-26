"""Registry of the models that can be rendered."""

from __future__ import annotations

from importlib import import_module


class Workbench:
	"""Looks up a model class by name.

	A model class has a shots mapping, takes a Geometry and has a build method.
	The package of a tool is its name with underscores, and it loads when it is
	asked for, so a tool that is broken stops only itself.
	"""

	def names(self) -> list[str]:
		return list(self._models())

	def model(self, name: str) -> type:
		model = self._models()[name]
		return getattr(import_module(f".{name.replace('-', '_')}", __package__), model)

	def _models(self) -> dict[str, str]:
		"""The class of every tool by its name, one tool per line."""
		return {
			"drill": "Drill",
			"sander": "Sander",
			"socket-set": "SocketSet",
			"tape-measure": "TapeMeasure",
			"torch": "Torch",
			"jigsaw": "Jigsaw",
			"circular-saw": "CircularSaw",
			"hedge-trimmer": "HedgeTrimmer",
			"pressure-washer": "PressureWasher",
			"carpet-cleaner": "CarpetCleaner",
			"stand-mixer": "StandMixer",
			"pasta-machine": "PastaMachine",
			"camp-stove": "CampStove",
			"claw-hammer": "ClawHammer",
			"hand-plane": "HandPlane",
			"stepladder": "Stepladder",
			"extension-ladder": "ExtensionLadder",
			"roof-ladder": "RoofLadder",
			"wheelbarrow": "Wheelbarrow",
			"car-ramps": "CarRamps",
			"trolley-jack": "TrolleyJack",
			"tent": "Tent",
			"cool-box": "CoolBox",
			"preserving-pan": "PreservingPan",
			"watering-can": "WateringCan",
		}
