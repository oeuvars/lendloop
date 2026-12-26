"""Values that define the look of each finish."""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from .types import BrushedSpec, Finish, FinishSpec, TankSpec, WoodSpec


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
		# Anodised aluminium, a step darker than the satin one, for a frame that stands behind.
		Finish.ANODISED_ALUMINIUM: FinishSpec(
			color=(0.500, 0.500, 0.497),
			metallic=1.0,
			roughness=0.38,
			grain_scale=55.0,
			grain_depth=0.0009,
			grain_roughness=0.05,
		),
		# Cold drawn steel tube without a bead grain, for rods so thin in the picture that one grain of the
		# satin metals is a whole pixel and frays their edges.
		Finish.DRAWN_STEEL: FinishSpec(
			color=(0.620, 0.630, 0.650),
			metallic=1.0,
			roughness=0.24,
			cloud_roughness=0.01,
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
		# The same plastic, darker, for a control that faces the key light and would come out too light.
		Finish.DEEP_ORANGE_PLASTIC: FinishSpec(
			color=(0.785, 0.108, 0.002),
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
		# Black enamel of a pressed dish, which faces up. With the reflectance of the black plastic it would
		# mirror the sweep and read grey.
		Finish.ENAMEL_BLACK: FinishSpec(
			color=(0.0038, 0.0038, 0.0038),
			metallic=0.0,
			roughness=0.46,
			specular=0.08,
			grain_scale=48.0,
			grain_depth=0.0006,
			grain_roughness=0.04,
			cloud_roughness=0.02,
		),
		# Ground and polished steel of a roller, which mirrors the studio as hard lines.
		Finish.POLISHED_STEEL: FinishSpec(
			color=(0.200, 0.207, 0.220),
			metallic=1.0,
			roughness=0.16,
			cloud_roughness=0.01,
		),
		# Coated cloth of a flysheet, the colour of the off-white plastic, with a fine even weave. It is so dull
		# that no light of the studio shows on it as a sheen, which would make it look moulded.
		Finish.COATED_FABRIC: FinishSpec(
			color=(0.794, 0.764, 0.683),
			metallic=0.0,
			roughness=0.85,
			specular=0.12,
			grain_scale=60.0,
			grain_depth=0.0020,
			grain_roughness=0.03,
			cloud_roughness=0.02,
		),
		# The same cloth in the orange of the controls, for a hood. Its colour is an eighth darker than the plastic,
		# because cloth that lies open to the light from above comes out lighter than a control on a side.
		Finish.ORANGE_FABRIC: FinishSpec(
			color=(0.816, 0.119, 0.002),
			metallic=0.0,
			roughness=0.85,
			specular=0.12,
			grain_scale=60.0,
			grain_depth=0.0020,
			grain_roughness=0.03,
			cloud_roughness=0.02,
		),
		# Milky polyethylene of an ice pack, a pale cool white with a soft shine.
		Finish.MILKY_PLASTIC: FinishSpec(
			color=(0.600, 0.700, 0.760),
			metallic=0.0,
			roughness=0.24,
			specular=0.5,
			grain_scale=40.0,
			grain_depth=0.0012,
			grain_roughness=0.03,
		),
		# The clear wall of a water tank, a pale cool grey body that the ground shows through.
		Finish.CLEAR_PLASTIC: TankSpec(
			color=(0.500, 0.575, 0.615),
			metallic=0.0,
			roughness=0.07,
			pane_ior=1.7,
			rim=(0.720, 0.790, 0.830),
			body=0.17,
			edge_body=0.95,
			edge_power=2.4,
		),
		# The smoked wall of a tank for dirty water, a dark grey that little shows through.
		Finish.SMOKED_PLASTIC: TankSpec(
			color=(0.055, 0.062, 0.070),
			metallic=0.0,
			roughness=0.08,
			pane_ior=1.7,
			rim=(0.330, 0.360, 0.390),
			body=0.54,
			edge_body=0.95,
			edge_power=1.6,
		),
		# Brushed stainless steel of a mixing bowl or a preserving pan, a little warmer than the satin steel.
		Finish.STAINLESS_STEEL: BrushedSpec(
			color=(0.620, 0.620, 0.610),
			metallic=1.0,
			roughness=0.26,
			cloud_roughness=0.015,
			anisotropy=0.85,
			anisotropy_turn=0.25,
			line_frequency=11.0,
			streak_frequency=0.55,
			line_detail=2.0,
			line_reach=20.0,
			line_roughness=0.09,
			line_depth=0.0007,
			bands=(
				(0.00, 1.40), (0.07, 0.36), (0.16, 1.20), (0.23, 0.70), (0.31, 1.52), (0.40, 0.34),
				(0.50, 1.32), (0.59, 0.46), (0.69, 1.48), (0.78, 0.36), (0.87, 1.14), (0.93, 0.64),
				(1.00, 1.40),
			),
		),
		# Light ash, oiled, for handles.
		Finish.ASH_WOOD: WoodSpec(
			color=(0.815, 0.570, 0.355),
			metallic=0.0,
			roughness=0.50,
			specular=0.35,
			cloud_roughness=0.03,
			ring_center=(2.1, -2.6),
			ring_tilt_deg=-3.0,
			ring_spacing=0.27,
			ring_unevenness=(0.20, 1.6),
			ring_warp=(0.12, 0.16, 0.6),
			ring_profile=((0.0, 0.0), (0.40, 0.08), (0.75, 0.50), (0.87, 1.0), (0.94, 1.0), (1.0, 0.0)),
			late_color=(0.560, 0.325, 0.175),
			late_roughness=0.44,
			pore_color=(0.480, 0.280, 0.155),
			pore_frequency=(2.2, 30.0),
			pore_edges=(0.62, 0.70),
			late_pores=0.25,
			pore_depth=0.002,
		),
	}
)
