"""Finish names and their physical description."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class Finish(Enum):
	"""Surface finishes available to every tool."""

	BRUSHED_ALUMINIUM = "brushed-aluminium"
	SATIN_METAL = "satin-metal"
	POLISHED_STEEL = "polished-steel"
	SATIN_BLACK_METAL = "satin-black-metal"
	BLACK_POLYMER = "black-polymer"
	RUBBER = "rubber"
	WHITE_PRINT = "white-print"
	BLACK_PRINT = "black-print"
	RED_PRINT = "red-print"
	LIT_LAMP = "lit-lamp"
	DARK_LENS = "dark-lens"
	CLAY = "clay"
	BLADE_ENAMEL = "blade-enamel"
	PILLOWED_ALUMINIUM = "pillowed-aluminium"
	ROLLED_ALUMINIUM = "rolled-aluminium"
	TURNED_DIAL = "turned-dial"
	POLISHED_CHROME = "polished-chrome"
	SATIN_CHROME = "satin-chrome"


@dataclass(frozen=True)
class FinishSpec:
	"""Parameters of one finish. Lengths are in cm."""

	#: Linear base colour.
	color: tuple[float, float, float]
	#: 1 for metal, 0 for paint and polymer.
	metallic: float
	#: Mean roughness.
	roughness: float
	#: Specular level of dielectrics. 0.5 is physically neutral.
	specular: float = 0.5
	#: Stretch of the highlight across the brushing direction.
	anisotropy: float = 0.0
	#: Draws the grain as long streaks along the object X axis.
	brushed: bool = False
	#: Frequency of the surface grain (features per cm). Zero leaves the surface smooth.
	grain_scale: float = 0.0
	#: Height of the grain bumps (cm).
	grain_depth: float = 0.0
	#: Roughness swing caused by the grain.
	grain_roughness: float = 0.0
	#: Roughness swing of the slow variation that keeps large faces from looking dead.
	cloud_roughness: float = 0.025
	#: Emitted light. Zero for anything that does not glow.
	emission: float = 0.0
	#: Turns the highlight radially around the Y axis through center, as on turned metal.
	turned: bool = False
	#: Tilts the shading normal away from center in X and Z, per cm. A flat face then reads as crowned.
	pillow: float = 0.0
	#: Point the turned highlight and the pillow are measured from (cm).
	center: tuple[float, float, float] = (0.0, 0.0, 0.0)
	#: Brightness swing of the coarse streaks on brushed metal, as a share of its colour.
	streak: float = 0.0


@dataclass(frozen=True)
class Falloff:
	"""Reflectance painted across a flat face that a softbox cannot shade by itself.

	It replaces the brightness of a finish and keeps its tint. Points are (x, z)
	in object coordinates.
	"""

	#: Brightest corner of the face.
	bright: tuple[float, float]
	#: Darkest corner of the face.
	dim: tuple[float, float]
	#: (position, reflectance) pairs from the bright corner at 0 to the dim corner at 1.
	stops: tuple[tuple[float, float], ...]
	#: Reflectance of edges that roll upward.
	crest: float
	#: Reflectance of edges that roll downward.
	trough: float
	#: Runs the far (+Y) side the other way along X, so a turned model is still lit from the left.
	mirrored: bool = True
