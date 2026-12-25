"""Values that define the look of each finish."""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from .types import Finish, FinishSpec


@dataclass(frozen=True)
class GrainSettings:
	"""Noise layout shared by all finishes."""

	#: Octaves of the surface grain.
	grain_detail: float = 2.0
	#: Noise scale of the slow roughness variation (features per cm).
	cloud_scale: float = 0.33
	#: Octaves of the slow roughness variation.
	cloud_detail: float = 3.0
	#: Strength of the bump node.
	bump_strength: float = 0.6
	#: Range of the normal's Z over which an edge takes on its crest or trough reflectance.
	edge_roll: tuple[float, float] = (0.2, 0.75)
	#: Range of height minus length, in shares of an object's bounds, that a gradient runs across.
	gradient_span: tuple[float, float] = (-0.8, 0.8)


#: Noise layout shared by all finishes.
GRAIN = GrainSettings()

#: Physical description of every finish.
FINISHES = MappingProxyType(
	{
		# Charge lamps that are off.
		Finish.DARK_LENS: FinishSpec(color=(0.055, 0.058, 0.065), metallic=0.0, roughness=0.08),
		# Warm white semi matte housings with a fine grain.
		Finish.OFF_WHITE_PLASTIC: FinishSpec(
			color=(0.794, 0.764, 0.683),
			metallic=0.0,
			roughness=0.38,
			specular=0.5,
			grain_scale=34.0,
			grain_depth=0.0065,
			grain_roughness=0.07,
			cloud_roughness=0.04,
		),
		# Neutral black working ends and control surfaces.
		Finish.MATTE_BLACK: FinishSpec(
			color=(0.0038, 0.0038, 0.0038),
			metallic=0.0,
			roughness=0.42,
			specular=0.22,
			gradient=(0.001, 0.012),
			grain_scale=48.0,
			grain_depth=0.0010,
			grain_roughness=0.05,
			cloud_roughness=0.03,
		),
		# Turned black parts, a little glossier so that a long highlight separates their steps.
		Finish.TURNED_BLACK: FinishSpec(
			color=(0.0038, 0.0038, 0.0038),
			metallic=0.0,
			roughness=0.30,
			specular=0.55,
			grain_scale=48.0,
			grain_depth=0.0006,
			grain_roughness=0.04,
			cloud_roughness=0.02,
		),
		# Bead blasted pale aluminium.
		Finish.SATIN_ALUMINIUM: FinishSpec(
			color=(0.740, 0.740, 0.735),
			metallic=1.0,
			roughness=0.38,
			grain_scale=55.0,
			grain_depth=0.0009,
			grain_roughness=0.05,
		),
		# Bead blasted steel, a little darker and cooler than the aluminium.
		Finish.SATIN_STEEL: FinishSpec(
			color=(0.530, 0.545, 0.575),
			metallic=1.0,
			roughness=0.32,
			grain_scale=65.0,
			grain_depth=0.0007,
			grain_roughness=0.04,
		),
		# The one control the hand uses most. Reads as #e8611c when lit.
		Finish.ORANGE_PLASTIC: FinishSpec(
			color=(0.938, 0.137, 0.002),
			metallic=0.0,
			roughness=0.44,
			specular=0.20,
			grain_scale=55.0,
			grain_depth=0.0008,
			grain_roughness=0.04,
		),
		# Dark grey print on off-white.
		Finish.DARK_PRINT: FinishSpec(color=(0.050, 0.050, 0.048), metallic=0.0, roughness=0.5, specular=0.25),
		# Off-white print on black.
		Finish.LIGHT_PRINT: FinishSpec(color=(0.660, 0.645, 0.600), metallic=0.0, roughness=0.5, specular=0.25),
		# The one lamp that means something.
		Finish.GREEN_LAMP: FinishSpec(
			color=(0.033, 0.288, 0.101),
			metallic=0.0,
			roughness=0.40,
			specular=0.10,
			emission=0.75,
			cloud_roughness=0.0,
		),
		# Glass face of a lens over a lamp.
		Finish.CLEAR_LENS: FinishSpec(
			color=(0.965, 0.975, 0.975), metallic=0.0, roughness=0.01, pane_ior=1.45
		),
		# Polished aluminium coat of the parabola behind a lamp.
		Finish.REFLECTOR: FinishSpec(
			color=(0.860, 0.865, 0.870), metallic=1.0, roughness=0.06, cloud_roughness=0.0
		),
		# Bevel and side of a glass lens, which catch more light than its face.
		Finish.LENS_EDGE: FinishSpec(
			color=(0.860, 0.930, 0.900), metallic=0.0, roughness=0.03, pane_ior=2.4
		),
		# Thin glass envelope of a bulb.
		Finish.BULB_GLASS: FinishSpec(
			color=(0.780, 0.815, 0.810), metallic=0.0, roughness=0.02, pane_ior=2.6
		),
		# Cold tungsten wire.
		Finish.FILAMENT: FinishSpec(color=(0.090, 0.075, 0.060), metallic=1.0, roughness=0.45),
		# Yellow enamel of a measuring blade.
		Finish.BLADE_YELLOW: FinishSpec(color=(0.860, 0.500, 0.014), metallic=0.0, roughness=0.32, specular=0.3),
		# Form study.
		Finish.CLAY: FinishSpec(color=(0.30, 0.30, 0.30), metallic=0.0, roughness=0.55),
	}
)
