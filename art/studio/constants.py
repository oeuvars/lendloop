"""The light rig and sampling settings."""

from __future__ import annotations

from dataclasses import dataclass
from math import radians, tan
from types import MappingProxyType

from materials.types import Finish

from .types import Panel, RigPreset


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
class LitFinishes:
	"""The finishes that the linked panels of the large rig are made for."""

	#: Off-white bodies and the prints.
	light: tuple[Finish, ...] = (
		Finish.OFF_WHITE_PLASTIC,
		Finish.ASH_WOOD,
		Finish.COATED_FABRIC,
		Finish.MILKY_PLASTIC,
		Finish.DARK_PRINT,
		Finish.LIGHT_PRINT,
	)
	#: The orange control, which the left lift would wash out.
	orange: tuple[Finish, ...] = (Finish.ORANGE_PLASTIC, Finish.ORANGE_FABRIC, Finish.DEEP_ORANGE_PLASTIC)
	#: Real metal.
	metal: tuple[Finish, ...] = (
		Finish.SATIN_ALUMINIUM,
		Finish.ANODISED_ALUMINIUM,
		Finish.SATIN_STEEL,
		Finish.STAINLESS_STEEL,
		Finish.POLISHED_STEEL,
		Finish.DRAWN_STEEL,
	)
	#: Black working ends, tyres and grips.
	black: tuple[Finish, ...] = (Finish.MATTE_BLACK, Finish.TURNED_BLACK)


#: The finishes that the linked panels of the large rig are made for.
LIT = LitFinishes()

#: Softboxes for large tools built at a scale, about 20 cm long. A softbox gives nothing to the parts it
#: is not linked to and still hides the world behind it, so for them it is a black card. Every linked
#: panel here is therefore seen either by matte surfaces alone or in reflections alone, and stands where
#: the other parts do not miss what it hides. A dim or black card works on every part that mirrors it,
#: whatever finishes it names, so the dim cards name none.
LARGE_PANELS = (
	# The key as matte surfaces see it, which models every body.
	Panel("key", 24.0, 40.0, 38.0, 60.0, 60.0, radiance=2.35, falloff=0.55, feather=0.65, glossy=False),
	# The key as reflections see it.
	Panel("key-card", 24.0, 40.0, 38.0, 48.0, 48.0, radiance=1.7, falloff=0.20, feather=0.65, diffuse=False),
	# Rolls a highlight over top edges, and leaves the matte tops a step under the faces beside them.
	Panel("overhead", 180.0, 56.0, 42.0, 56.0, 30.0, radiance=0.3, falloff=0.20, feather=0.55, diffuse=False),
	# Floor bounce that lifts the undersides.
	Panel("under-card", 8.0, -38.0, 40.0, 48.0, 22.0, radiance=0.50, falloff=0.30, feather=0.55),
	# Makes the faces turned to the left the lightest of a body.
	Panel(
		"left-lift", 66.0, 6.0, 42.0, 16.0, 36.0,
		radiance=11.5, falloff=0.60, feather=0.50, glossy=False, finishes=LIT.light,
	),
	# Keeps the faces turned to the right from going grey.
	Panel(
		"right-lift", -28.0, 8.0, 44.0, 20.0, 44.0,
		radiance=1.3, falloff=0.60, feather=0.50, glossy=False, finishes=LIT.light + LIT.orange,
	),
	# What metal mirrors on the left in place of the bright surroundings, so that its base is dark.
	Panel("left-dim", 89.0, -16.0, 36.0, 45.0, 60.0, radiance=0.05, falloff=1.0, feather=0.15, diffuse=False),
	# The bright line along metal on the left, tilted so that upright and lying parts both cross it.
	Panel(
		"left-strip", 126.0, -30.0, 30.0, 11.0, 44.0,
		radiance=1.6, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=37.0,
	),
	# The softer second rise on the left, further round.
	Panel(
		"left-rise", 170.0, 4.0, 31.0, 10.0, 44.0,
		radiance=0.3, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=4.0,
	),
	# The dark base of metal on the right.
	Panel("right-dim", -65.0, -27.0, 36.0, 45.0, 60.0, radiance=0.05, falloff=1.0, feather=0.15, diffuse=False),
	# The bright line along metal on the right.
	Panel(
		"right-strip", -56.0, -17.0, 30.0, 5.0, 44.0,
		radiance=5.0, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=41.0,
	),
	# The softer second rise on the right.
	Panel(
		"right-rise", -150.0, 1.0, 31.0, 10.0, 44.0,
		radiance=0.3, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=-39.0,
	),
	# A dark base low in front, for metal that looks straight at the camera.
	Panel("front-dim", 18.0, -45.0, 35.0, 28.0, 39.0, radiance=0.05, falloff=1.0, feather=0.30, diffuse=False),
	# The bright line on that metal.
	Panel(
		"front-strip", 18.0, -4.0, 29.0, 5.4, 34.0,
		radiance=3.5, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=33.0,
	),
	# Lights an edge on the upper left of black parts, so that they stand off a dark ground.
	Panel(
		"left-edge", 104.0, 12.0, 30.0, 6.0, 44.0,
		radiance=48.0, falloff=0.60, feather=0.50, diffuse=False, finishes=LIT.black,
	),
	# Lights an edge on the right of black parts.
	Panel(
		"right-edge", -98.0, 42.0, 36.0, 30.0, 30.0,
		radiance=28.0, falloff=0.70, feather=0.80, diffuse=False, finishes=LIT.black,
	),
)

@dataclass(frozen=True)
class BoxFinishes:
	"""The finishes that the linked panels of the box rig light. For every other part such a panel is a black card."""

	#: All but the orange control, which their reflections would pale.
	unlit_orange: tuple[Finish, ...] = tuple(finish for finish in Finish if finish not in LIT.orange)
	#: All but real metal, which finds the floor dark and so turns a dark face to it.
	floor: tuple[Finish, ...] = tuple(finish for finish in Finish if finish not in LIT.metal)
	#: All but the black parts, which it would grey, and the orange, which it would pale.
	front: tuple[Finish, ...] = tuple(finish for finish in Finish if finish not in LIT.black + LIT.orange)
	#: All but the black parts and the dark print, which stay as dark as they are.
	lift: tuple[Finish, ...] = tuple(finish for finish in Finish if finish not in (*LIT.black, Finish.DARK_PRINT))
	#: Coloured parts, which need their light from above where the off-white must not have it.
	colored: tuple[Finish, ...] = (*LIT.orange, Finish.BLADE_YELLOW, Finish.ASH_WOOD)
	#: Parts that mirror the dim card on the floor. A blade stays grey and a black part keeps its tone.
	dim_floor: tuple[Finish, ...] = (Finish.SATIN_STEEL, *LIT.black)


#: The finishes that the linked panels of the box rig light.
BOX_LIT = BoxFinishes()

#: Softboxes for box shaped tools of 15 to 35 cm, seen from azimuth 24 to 40 and elevation 18 to 32 with
#: the rig at azimuth -32. The long side is the lightest face and runs from light at the left to darker at
#: the right, the tops are a step darker and the left end darker again, all without painted light.
BOX_PANELS = (
	# The key as matte surfaces see it, low enough in strength that the lift can shape the long side.
	Panel("key", 24.0, 40.0, 38.0, 60.0, 60.0, radiance=1.65, falloff=0.55, feather=0.65, glossy=False),
	# The key as reflections see it.
	Panel(
		"key-card", 24.0, 40.0, 38.0, 48.0, 48.0,
		radiance=1.25, falloff=0.20, feather=0.65, diffuse=False, finishes=BOX_LIT.unlit_orange,
	),
	# A black card behind, which shades the tops.
	Panel("overhead", 180.0, 56.0, 42.0, 56.0, 30.0, radiance=0.0, falloff=0.20, feather=0.55),
	# Weak card on the shaded side.
	Panel("flank-card", -64.0, 8.0, 40.0, 30.0, 44.0, radiance=1.0, falloff=0.10, feather=0.45, gradient_deg=35.0),
	# A black card on the left, which shades the left end.
	Panel("far-card", 82.0, 14.0, 40.0, 28.0, 40.0, radiance=0.0, falloff=0.25, feather=0.55, gradient_deg=-35.0),
	# Narrow strip high on the right, a long soft highlight.
	Panel(
		"sheen-strip", -106.0, 41.0, 36.0, 4.5, 56.0,
		radiance=11.0, falloff=0.55, feather=0.70, diffuse=False, finishes=BOX_LIT.unlit_orange,
	),
	# Small source near the key, which draws a hairline on bevels that face the camera.
	Panel(
		"bevel-card", 8.0, 30.0, 34.0, 12.0, 12.0,
		radiance=10.0, falloff=0.60, feather=0.70, diffuse=False, finishes=BOX_LIT.unlit_orange,
	),
	# Strip almost straight behind, the rim on rounded edges.
	Panel("right-rim", -160.0, 24.0, 36.0, 12.0, 44.0, radiance=2.5, falloff=0.35, feather=0.60, diffuse=False),
	# Floor bounce that lifts the undersides.
	Panel(
		"under-card", 8.0, -38.0, 40.0, 48.0, 22.0,
		radiance=1.5, falloff=0.30, feather=0.55, finishes=BOX_LIT.floor,
	),
	# Low card well round to the left, which gives upright parts a light side.
	Panel(
		"front-card", 38.0, 4.0, 38.0, 24.0, 46.0,
		radiance=3.0, falloff=0.60, feather=0.70, finishes=BOX_LIT.front,
	),
	# Above. Fills the coloured parts and is a black card for the off-white tops.
	Panel(
		"top-card", 0.0, 84.0, 36.0, 34.0, 34.0,
		radiance=1.0, falloff=1.0, feather=0.20, glossy=False, finishes=BOX_LIT.colored,
	),
	# Near the left end, so that the long side is lightest there and falls off to the right.
	Panel(
		"left-lift", 66.0, 6.0, 20.0, 8.0, 30.0,
		radiance=4.2, falloff=0.60, feather=0.50, glossy=False, finishes=BOX_LIT.lift,
	),
	# Lights an edge on the right of black parts. It stays low, or flat black prints on top mirror it.
	Panel(
		"right-edge", -55.0, -18.0, 36.0, 4.0, 22.0,
		radiance=18.0, falloff=0.60, feather=0.50, diffuse=False, finishes=LIT.black,
	),
	# Lights an edge on the left of black parts, low for the same reason.
	Panel(
		"left-edge", -130.0, -18.0, 38.0, 6.0, 22.0,
		radiance=20.0, falloff=0.60, feather=0.50, diffuse=False, finishes=LIT.black,
	),
	# Lights the underside of a black bend, as of a cable that turns.
	Panel(
		"under-edge", -100.0, -48.0, 38.0, 30.0, 24.0,
		radiance=1.5, falloff=0.60, feather=0.50, diffuse=False, finishes=LIT.black,
	),
	# The bright line on metal that looks toward the camera.
	Panel(
		"front-strip", 18.0, -4.0, 29.0, 5.4, 34.0,
		radiance=2.5, falloff=0.80, feather=0.50, diffuse=False, finishes=LIT.metal, tilt_deg=33.0,
	),
	# A dim card over the upper edge of the floor bounce. Without it a blade that hangs down is near black.
	Panel(
		"steel-dim", 8.0, -25.0, 38.0, 48.0, 10.0,
		radiance=0.6, falloff=1.0, feather=0.30, diffuse=False, finishes=BOX_LIT.dim_floor,
	),
)

#: The sets of lights that a shot can name.
RIGS = MappingProxyType(
	{
		"standard": RigPreset(PANELS),
		"large": RigPreset(LARGE_PANELS, max_adjustments=2),
		"box": RigPreset(BOX_PANELS, max_adjustments=2),
	}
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
