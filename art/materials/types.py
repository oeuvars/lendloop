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
	ANODISED_ALUMINIUM = "anodised-aluminium"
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
	STAINLESS_STEEL = "stainless-steel"
	ASH_WOOD = "ash-wood"
	COATED_FABRIC = "coated-fabric"
	ORANGE_FABRIC = "orange-fabric"
	DEEP_ORANGE_PLASTIC = "deep-orange-plastic"
	ENAMEL_BLACK = "enamel-black"
	POLISHED_STEEL = "polished-steel"
	MILKY_PLASTIC = "milky-plastic"
	CLEAR_PLASTIC = "clear-plastic"
	SMOKED_PLASTIC = "smoked-plastic"
	DRAWN_STEEL = "drawn-steel"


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
class BrushedSpec(FinishSpec):
	"""Metal brushed round the upright axis through the middle of each part's bounds."""

	#: How far the highlights are stretched, 0 to 1.
	anisotropy: float = 0.0
	#: Turn of the stretch away from the tangent that runs round the axis (whole turns).
	anisotropy_turn: float = 0.0
	#: Brush lines per cm, counted across the brushing.
	line_frequency: float = 0.0
	#: Breaks of a brush line per cm, counted along the brushing.
	streak_frequency: float = 0.0
	#: Octaves of the brush lines.
	line_detail: float = 0.0
	#: Length that the distance from the axis, in shares of the bounds, stands for (cm). It draws
	#: circles on the faces that look up or down, where the height alone does not change.
	line_reach: float = 0.0
	#: Roughness swing of the brush lines.
	line_roughness: float = 0.0
	#: Height of the brush lines (cm).
	line_depth: float = 0.0
	#: (share of a turn round the axis, factor on the base colour) pairs, from 0 to 1. They draw
	#: upright bands of light and dark, which the even light of the studio cannot draw on a round
	#: wall by itself. Share 0 and 1 are the same place and take the same factor.
	bands: tuple[tuple[float, float], ...] = ((0.0, 1.0), (1.0, 1.0))


@dataclass(frozen=True)
class WoodSpec(FinishSpec):
	"""Solid wood with its grain along X. The base colour is the early wood.

	The growth rings lie round an axis outside the part, given in object coordinates,
	so that the sides of a part show long lines and pointed arches and its ends show
	curved rings.
	"""

	#: Where the middle of the rings crosses X zero, as (y, z).
	ring_center: tuple[float, float] = (0.0, 0.0)
	#: Rise of the middle of the rings toward +X, negative where it falls (degrees).
	ring_tilt_deg: float = 0.0
	#: Mean distance between rings (cm).
	ring_spacing: float = 1.0
	#: Unevenness of that distance: how far a slow noise moves a ring (cm) and its frequency across the rings.
	ring_unevenness: tuple[float, float] = (0.0, 1.0)
	#: Warp of the rings along the grain: how far (cm) and the frequency along and across it (per cm).
	ring_warp: tuple[float, float, float] = (0.0, 1.0, 1.0)
	#: (share of one ring, share of late wood) pairs from the start of a ring at 0 to its end at 1.
	ring_profile: tuple[tuple[float, float], ...] = ((0.0, 0.0), (1.0, 0.0))
	#: Linear base colour of the dark late wood.
	late_color: tuple[float, float, float] = (0.0, 0.0, 0.0)
	#: Roughness of the late wood.
	late_roughness: float = 0.5
	#: Linear base colour inside a pore.
	pore_color: tuple[float, float, float] = (0.0, 0.0, 0.0)
	#: Pores per cm along the grain and across it.
	pore_frequency: tuple[float, float] = (1.0, 1.0)
	#: Values of the pore noise between which wood turns into pore.
	pore_edges: tuple[float, float] = (1.0, 1.0)
	#: Share of the pores that stays in the late wood.
	late_pores: float = 0.0
	#: Depth of a pore (cm).
	pore_depth: float = 0.0


@dataclass(frozen=True)
class TankSpec(FinishSpec):
	"""The thin wall of a clear or smoked tank. The base colour is that of its body and pane_ior that of its shine.

	It lets the camera and the light straight through without bending them, mixed with a body of its own, so that
	a tank keeps a tone on a light and on a dark ground and the file keeps the alpha of what shows through. Only
	the faces turned to the viewer add to it, so a closed shell counts two walls.
	"""

	#: Linear colour of the body where the wall turns away from the viewer.
	rim: tuple[float, float, float] = (1.0, 1.0, 1.0)
	#: Share of one wall that its body takes from what stands behind it.
	body: float = 0.3
	#: That share where the wall turns away from the viewer.
	edge_body: float = 0.9
	#: Power of the turn from the one share to the other. A higher one keeps the bright rim narrower.
	edge_power: float = 3.0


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
