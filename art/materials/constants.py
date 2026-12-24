"""Values that define the look of each finish."""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from .types import Finish, FinishSpec


@dataclass(frozen=True)
class GrainSettings:
	"""Noise layout shared by all finishes."""

	#: Noise scale of brushed metal along X, Y and Z. Low on X so the grain reads as streaks.
	brush_scale: tuple[float, float, float] = (0.55, 48.0, 48.0)
	#: Noise scale of the slow roughness variation (features per cm).
	cloud_scale: float = 0.33
	#: Strength of the bump node.
	bump_strength: float = 0.6
	#: Rotation that turns the anisotropic highlight across the brushing direction (turns).
	brush_rotation: float = 0.25
	#: Noise scale of the coarse streaks, on top of brush_scale. About 14 streaks per cm.
	streak_scale: float = 0.3
	#: Range of the normal's Z over which an edge takes on its crest or trough reflectance.
	edge_roll: tuple[float, float] = (0.2, 0.75)


#: Noise layout shared by all finishes.
GRAIN = GrainSettings()

#: Physical description of every finish.
FINISHES = MappingProxyType(
	{
		# Shell plates. Neutral with a slight cool bias.
		Finish.BRUSHED_ALUMINIUM: FinishSpec(
			color=(0.610, 0.618, 0.630),
			metallic=1.0,
			roughness=0.28,
			anisotropy=0.6,
			brushed=True,
			grain_scale=1.0,
			grain_depth=0.0022,
			grain_roughness=0.07,
			streak=0.14,
		),
		# Bead blasted bright metal, for triggers and small hardware.
		Finish.SATIN_METAL: FinishSpec(
			color=(0.580, 0.588, 0.600),
			metallic=1.0,
			roughness=0.34,
			grain_scale=60.0,
			grain_depth=0.0012,
			grain_roughness=0.04,
		),
		# Jaws, bit and trim rings.
		Finish.POLISHED_STEEL: FinishSpec(
			color=(0.560, 0.565, 0.580),
			metallic=1.0,
			roughness=0.18,
			cloud_roughness=0.04,
		),
		# Anodised collar, chuck and knobs.
		Finish.SATIN_BLACK_METAL: FinishSpec(
			color=(0.038, 0.039, 0.043),
			metallic=1.0,
			roughness=0.27,
			cloud_roughness=0.03,
		),
		# Bead blasted housing polymer with a sheen that carries long reflections.
		Finish.BLACK_POLYMER: FinishSpec(
			color=(0.023, 0.0235, 0.025),
			metallic=0.0,
			roughness=0.36,
			specular=0.6,
			grain_scale=150.0,
			grain_depth=0.0007,
			grain_roughness=0.04,
		),
		# Soft grip inserts.
		Finish.RUBBER: FinishSpec(
			color=(0.017, 0.0172, 0.018),
			metallic=0.0,
			roughness=0.50,
			specular=0.45,
			grain_scale=90.0,
			grain_depth=0.0012,
			grain_roughness=0.05,
		),
		# Pad printed markings on dark parts.
		Finish.WHITE_PRINT: FinishSpec(color=(0.78, 0.79, 0.80), metallic=0.0, roughness=0.45),
		# Pad printed markings on bright parts.
		Finish.BLACK_PRINT: FinishSpec(color=(0.012, 0.012, 0.014), metallic=0.0, roughness=0.42),
		# Indicator paint.
		Finish.RED_PRINT: FinishSpec(color=(0.48, 0.012, 0.010), metallic=0.0, roughness=0.30),
		# The one charge lamp that is on.
		Finish.LIT_LAMP: FinishSpec(color=(0.85, 0.87, 0.90), metallic=0.0, roughness=0.2, emission=3.5),
		# Charge lamps that are off.
		Finish.DARK_LENS: FinishSpec(color=(0.055, 0.058, 0.065), metallic=0.0, roughness=0.08),
		# Off white painted steel of a tape blade.
		Finish.BLADE_ENAMEL: FinishSpec(color=(0.76, 0.76, 0.73), metallic=0.0, roughness=0.34),
		# Brushed front plate of the tape measure. The pillow spreads the rig from white to mid grey.
		Finish.PILLOWED_ALUMINIUM: FinishSpec(
			color=(0.720, 0.730, 0.745),
			metallic=1.0,
			roughness=0.34,
			anisotropy=0.6,
			brushed=True,
			grain_scale=1.0,
			grain_depth=0.0016,
			grain_roughness=0.05,
			pillow=0.06,
			center=(0.0, -1.9, 3.6),
		),
		# Rolled edges of the front plate, bright enough to draw a line.
		Finish.ROLLED_ALUMINIUM: FinishSpec(color=(0.88, 0.89, 0.90), metallic=1.0, roughness=0.2),
		# Turned disc in the dial of the tape measure. The center is the dial axis.
		Finish.TURNED_DIAL: FinishSpec(
			color=(0.660, 0.670, 0.690),
			metallic=1.0,
			roughness=0.30,
			anisotropy=0.9,
			turned=True,
			center=(0.2, -1.9, 3.9),
		),
		# Mirror chrome of socket bodies and the ratchet.
		Finish.POLISHED_CHROME: FinishSpec(
			color=(0.640, 0.650, 0.665), metallic=1.0, roughness=0.11, cloud_roughness=0.01
		),
		# Matte chrome of knurled bands and drive ends.
		Finish.SATIN_CHROME: FinishSpec(
			color=(0.560, 0.570, 0.590),
			metallic=1.0,
			roughness=0.32,
			grain_scale=120.0,
			grain_depth=0.0008,
			grain_roughness=0.03,
		),
		# Form study.
		Finish.CLAY: FinishSpec(color=(0.30, 0.30, 0.30), metallic=0.0, roughness=0.55),
	}
)
