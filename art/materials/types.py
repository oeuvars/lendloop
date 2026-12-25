"""Finish names and their physical description."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class Finish(Enum):
	"""Surface finishes available to every tool."""

	DARK_LENS = "dark-lens"
	CLAY = "clay"
	OFF_WHITE_PLASTIC = "off-white-plastic"
	MATTE_BLACK = "matte-black"
	TURNED_BLACK = "turned-black"
	SATIN_ALUMINIUM = "satin-aluminium"
	SATIN_STEEL = "satin-steel"
	ORANGE_PLASTIC = "orange-plastic"
	DARK_PRINT = "dark-print"
	LIGHT_PRINT = "light-print"
	GREEN_LAMP = "green-lamp"
	CLEAR_LENS = "clear-lens"
	REFLECTOR = "reflector"
	LENS_EDGE = "lens-edge"
	BULB_GLASS = "bulb-glass"
	FILAMENT = "filament"
	BLADE_YELLOW = "blade-yellow"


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
	#: Index of refraction of a thin clear pane, which shows what is behind it and
	#: reflects by this index. Zero for every opaque finish.
	pane_ior: float = 0.0
	#: Base reflectance at the dim and bright corners of each object's bounds, which
	#: lays a soft gradient across a flat face. Toward -X and +Z is bright. Empty
	#: keeps the colour even.
	gradient: tuple[float, ...] = ()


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
