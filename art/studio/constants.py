"""The light rig and sampling settings."""

from __future__ import annotations

from dataclasses import dataclass

from .types import Panel


@dataclass(frozen=True)
class CameraSettings:
	"""Camera body shared by all shots."""

	#: Sensor width (mm). Outputs are square or wider than tall.
	sensor_mm: float = 36.0
	#: Far clipping distance (cm).
	clip_end: float = 2000.0


#: Camera body shared by all shots.
CAMERA = CameraSettings()


@dataclass(frozen=True)
class PathSettings:
	"""Light path limits."""

	#: Total bounces.
	max_bounces: int = 8
	#: Diffuse bounces.
	diffuse_bounces: int = 3
	#: Glossy bounces.
	glossy_bounces: int = 6
	#: Caps fireflies from small bright reflections.
	clamp_indirect: float = 8.0


#: Light path limits.
PATHS = PathSettings()


@dataclass(frozen=True)
class WorldSettings:
	"""Dim cool sweep behind the softboxes, seen only in reflections."""

	#: (height, linear colour) stops. Height 0 is straight down and 1 straight up.
	stops: tuple = (
		(0.00, (0.200, 0.214, 0.238)),
		(0.34, (0.230, 0.246, 0.274)),
		(0.50, (0.370, 0.394, 0.432)),
		(0.62, (0.290, 0.310, 0.344)),
		(1.00, (0.540, 0.568, 0.612)),
	)
	#: Overall strength.
	strength: float = 1.0


#: Dim cool sweep behind the softboxes.
WORLD = WorldSettings()

#: Softboxes and flags. The dark gaps between them give metal its bands.
PANELS = (
	# Large overhead box, slightly behind the object. Rolls a highlight over top edges.
	Panel("overhead", 180.0, 56.0, 42.0, 56.0, 40.0, radiance=3.2, falloff=0.15, feather=0.45),
	# The camera side flank mirrors this card. Its tilted gradient runs across the face.
	Panel("flank-card", -62.0, 12.0, 40.0, 36.0, 44.0, radiance=2.1, falloff=0.04, feather=0.30, gradient_deg=35.0),
	# Lights the other flank when a turn brings it round, and the front left corners.
	Panel("far-card", 64.0, 12.0, 40.0, 30.0, 36.0, radiance=1.7, falloff=0.10, feather=0.45, gradient_deg=-35.0),
	# Slim line that runs down the front left corners.
	Panel("front-strip", 34.0, 4.0, 44.0, 2.6, 52.0, radiance=4.5, falloff=0.40, feather=0.55),
	# Tall strip grazing from the left.
	Panel("left-strip", 118.0, 6.0, 36.0, 5.0, 56.0, radiance=9.0, falloff=0.35, feather=0.55),
	# Tall strip behind on the right for the rim.
	Panel("right-rim", -142.0, 14.0, 38.0, 6.0, 52.0, radiance=8.0, falloff=0.35, feather=0.55),
	# Large card low in front that draws the undersides.
	Panel("under-card", 8.0, -34.0, 40.0, 48.0, 20.0, radiance=1.1, falloff=0.30, feather=0.50),
	# Thin line low in front that draws the lower rolled edges.
	Panel("under-strip", 14.0, -36.0, 37.0, 46.0, 2.4, radiance=5.0, falloff=0.45, feather=0.55, on_request=True),
	# Black flag that cuts a dark band into round metal.
	Panel("right-flag", -104.0, 2.0, 34.0, 7.0, 46.0, radiance=0.0, falloff=1.0, feather=0.01),
)


@dataclass(frozen=True)
class GradeSettings:
	"""Adjustments applied by the view transform."""

	#: Exposure in stops.
	exposure: float = 0.2


#: Adjustments applied by the view transform.
GRADE = GradeSettings()
