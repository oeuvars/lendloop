"""The light rig and sampling settings."""

from __future__ import annotations

from dataclasses import dataclass
from math import radians, tan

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

	#: Total bounces. A lens and a reflector behind it need more than plain surfaces.
	max_bounces: int = 12
	#: Diffuse bounces.
	diffuse_bounces: int = 3
	#: Glossy bounces.
	glossy_bounces: int = 8
	#: Caps fireflies from small bright reflections.
	clamp_indirect: float = 8.0


#: Light path limits.
PATHS = PathSettings()


@dataclass(frozen=True)
class WorldSettings:
	"""Neutral sweep behind the softboxes, the fill light and what metal reflects between them."""

	#: (height, linear colour) stops. Height 0 is straight down and 1 straight up.
	stops: tuple = (
		(0.00, (0.420, 0.420, 0.420)),
		(0.30, (0.540, 0.540, 0.540)),
		(0.50, (0.940, 0.940, 0.940)),
		(0.62, (0.760, 0.760, 0.760)),
		(1.00, (1.050, 1.050, 1.050)),
	)
	#: Overall strength.
	strength: float = 1.0


#: Neutral sweep behind the softboxes.
WORLD = WorldSettings()


@dataclass(frozen=True)
class ReflectorWallSettings:
	"""Cards side by side that a polished reflector mirrors as bands of light and dark."""

	#: Azimuths of the card borders, from the camera outward (degrees).
	borders_deg: tuple[float, ...] = (-40.0, -4.0, 12.0, 34.0, 42.0, 58.0, 72.0, 82.0)
	#: Radiance of the card between each pair of borders.
	radiances: tuple[float, ...] = (0.8, 0.04, 1.5, 0.05, 0.9, 0.05, 1.4)
	#: Distance from the framing target, nearer than every other panel (cm).
	distance: float = 30.0
	#: Elevation that the cards reach above and below the framing target (degrees).
	reach_deg: float = 84.0
	#: Share of each half width that fades out, small so that the bands keep hard edges.
	feather: float = 0.02


#: Cards mirrored by a polished reflector.
REFLECTOR_WALL = ReflectorWallSettings()

#: Cards of the reflector wall. A shot enables and links them together under one name.
REFLECTOR_CARDS = tuple(
	Panel(
		"reflector-wall",
		(near + far) / 2,
		0.0,
		REFLECTOR_WALL.distance,
		2 * REFLECTOR_WALL.distance * tan(radians((far - near) / 2)),
		2 * REFLECTOR_WALL.distance * tan(radians(REFLECTOR_WALL.reach_deg)),
		radiance=radiance,
		falloff=1.0,
		feather=REFLECTOR_WALL.feather,
		on_request=True,
		diffuse=False,
	)
	for near, far, radiance in zip(
		REFLECTOR_WALL.borders_deg, REFLECTOR_WALL.borders_deg[1:], REFLECTOR_WALL.radiances
	)
)


#: Softboxes and flags. One large key from the upper left models the form and
#: the others stay weak enough that nothing on a plastic face clips.
PANELS = (
	# The key as matte surfaces see it. Large and soft, upper left of the camera.
	Panel("key", 24.0, 40.0, 38.0, 60.0, 60.0, radiance=2.95, falloff=0.55, feather=0.65, glossy=False),
	# The key as reflections see it, weaker and graded so that metal keeps its tone.
	Panel("key-card", 24.0, 40.0, 38.0, 48.0, 48.0, radiance=1.25, falloff=0.20, feather=0.65, diffuse=False),
	# Overhead box behind the object. Rolls a highlight over top edges.
	Panel("overhead", 180.0, 56.0, 42.0, 56.0, 30.0, radiance=1.3, falloff=0.20, feather=0.55),
	# Weak card on the shaded side, which keeps the fall off gentle.
	Panel("flank-card", -64.0, 8.0, 40.0, 30.0, 44.0, radiance=0.50, falloff=0.10, feather=0.45, gradient_deg=35.0),
	# Grazes the left ends and gives metal its bright band.
	Panel("far-card", 82.0, 14.0, 40.0, 14.0, 40.0, radiance=1.50, falloff=0.25, feather=0.55, gradient_deg=-35.0),
	# Narrow strip high on the right, only in reflections. Lays a long soft highlight along a barrel.
	Panel("sheen-strip", -106.0, 41.0, 36.0, 4.5, 56.0, radiance=7.5, falloff=0.55, feather=0.70, diffuse=False),
	# Small source near the key, only in reflections. Draws a hairline on bevels that face the camera.
	Panel("bevel-card", 8.0, 30.0, 34.0, 12.0, 12.0, radiance=5.0, falloff=0.60, feather=0.70, diffuse=False),
	# Strip almost straight behind, only in reflections. Draws the rim on rounded edges.
	Panel("right-rim", -160.0, 24.0, 36.0, 12.0, 44.0, radiance=2.5, falloff=0.35, feather=0.60, diffuse=False),
	# Floor bounce that lifts the undersides.
	Panel("under-card", 8.0, -38.0, 40.0, 48.0, 22.0, radiance=0.50, falloff=0.30, feather=0.55),
	# Low card well round to the left. Lights faces toward the front, so upright parts get a light side.
	Panel("front-card", 38.0, 4.0, 38.0, 24.0, 46.0, radiance=6.0, falloff=0.60, feather=0.70, on_request=True),
	# Only in reflections, high on the right. Runs a soft highlight along black parts that lie on the X axis.
	Panel(
		"chuck-card", -80.0, 50.0, 36.0, 30.0, 14.0,
		radiance=1.3, falloff=0.70, feather=0.80, diffuse=False, on_request=True,
	),
	# Black flag that cuts a dark band into round metal.
	Panel("right-flag", -108.0, 4.0, 34.0, 9.0, 46.0, radiance=0.0, falloff=1.0, feather=0.01),
	# Only on matte surfaces, behind the other panels. A shot links it to the plastic that needs a lift.
	Panel("fill-card", -28.0, 8.0, 44.0, 20.0, 44.0, radiance=1.0, falloff=0.60, feather=0.50, on_request=True, glossy=False),
	# Only on matte surfaces, well round to the left. A shot links it to one small part that needs a lift.
	Panel("accent-card", 62.0, 6.0, 42.0, 16.0, 36.0, radiance=1.0, falloff=0.60, feather=0.50, on_request=True, glossy=False),
	# Only in reflections. A narrow strip that a glass lens facing the camera's left mirrors as one streak.
	Panel(
		"lens-card", 89.0, -10.0, 30.0, 3.0, 26.0,
		radiance=8.0, falloff=0.60, feather=0.50, diffuse=False, on_request=True,
	),
	*REFLECTOR_CARDS,
)


@dataclass(frozen=True)
class GradeSettings:
	"""Adjustments applied by the view transform."""

	#: Exposure in stops.
	exposure: float = 0.0
	#: Tone curve as (value in, value out) in scene linear. It leaves black where it is,
	#: lifts shaded and middle tones so that off-white plastic reads lighter than the
	#: page, and rolls values above one off just under white, so nothing clips. The
	#: first and last points end the curve.
	curve: tuple[tuple[float, float], ...] = (
		(0.0, 0.0),
		(0.08, 0.08),
		(0.2, 0.235),
		(0.375, 0.497),
		(0.565, 0.683),
		(0.775, 0.830),
		(0.89, 0.912),
		(1.0, 0.950),
		(1.5, 0.988),
	)


#: Adjustments applied by the view transform.
GRADE = GradeSettings()
