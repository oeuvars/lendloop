"""Dimensions and camera shots of the pressure washer.

The model is built at 1 to 3, so that a washer with a lance of half a metre suits the lights of the studio.
Measures are written as the real washer's in cm over SCALE. The few that are about the picture alone, the
cells of the meshes, the seam and the lifts of the prints, are cm of the model.

The floor is Z zero, the front looks to -X and the camera stands on the -Y side.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner, SeamLip
from shared_types import Fit, Shot

#: Real centimetres to one centimetre of the model.
SCALE = 3.0


def _modelled(*rows: tuple[float, ...]) -> tuple[tuple[float, ...], ...]:
	"""Rows of real centimetres as rows of the model."""
	return tuple(tuple(value / SCALE for value in row) for row in rows)


@dataclass(frozen=True)
class BodyDimensions:
	"""The pebble: superellipses in plan along Z, under a low dome.

	The stations are rows of (height, front x, back x, half width). Between them a spline draws the outline,
	so that front, back and flank are each one long tense curve.
	"""

	stations: tuple[tuple[float, ...], ...] = _modelled(
		(4.0, -12.6, 12.4, 12.0),
		(10.0, -14.0, 13.7, 12.5),
		(18.0, -13.8, 13.8, 12.45),
		(26.0, -12.4, 12.9, 11.9),
		(33.0, -10.6, 11.6, 11.2),
		(38.0, -9.0, 10.4, 10.6),
		(42.0, -8.0, 9.6, 10.2),
	)
	#: Exponent of the superellipse in plan. Two is an ellipse, more is squarer.
	plan: float = 3.8
	#: Height of the underside.
	bottom: float = 5.6 / SCALE
	#: Height of the top at its highest.
	top: float = 40.0 / SCALE
	#: Place of the highest point along X.
	crest: float = 1.5 / SCALE
	#: How fast the top falls away along X and along Y, per cm of the model squared.
	fall: tuple[float, float] = (0.008 * SCALE, 0.004 * SCALE)
	#: Radius with which the top rolls into the sides.
	top_edge: float = 3.4 / SCALE
	#: The same at the underside.
	bottom_edge: float = 1.8 / SCALE


#: The body.
BODY = BodyDimensions()


@dataclass(frozen=True)
class MouldingSettings:
	"""How the body is meshed and where its part line runs."""

	#: The part line as rows of (x, z), a long curve that rises to the back.
	part_line: tuple[tuple[float, ...], ...] = _modelled(
		(-16.0, 14.6),
		(-9.0, 14.4),
		(0.0, 15.4),
		(8.0, 17.2),
		(16.0, 19.4),
	)
	#: Cell of the mesh.
	cell: float = 0.065
	#: Cell of the floor behind the part line.
	core_cell: float = 0.09
	#: Depth of that floor under the skin.
	core_inset: float = 0.1
	#: Half of the height of the band behind the part line in which the floor lies.
	core_reach: float = 0.3
	#: Room round the solid in its bounds.
	clearance: float = 0.3


#: The moulding.
MOULDING = MouldingSettings()

#: The part line round the body.
PART_SEAM = SeamLip(gap=0.05, edge=0.025, depth=0.14)


@dataclass(frozen=True)
class FootDimensions:
	"""The black tray under the body and the black plinth in the gap above it."""

	#: Outline of the tray seen from above, as (x, y, corner radius). Its corners follow those of the body.
	outline: tuple[Corner, ...] = (
		(-14.8 / SCALE, -13.2 / SCALE, 6.5 / SCALE),
		(13.8 / SCALE, -13.2 / SCALE, 6.5 / SCALE),
		(13.8 / SCALE, 13.2 / SCALE, 6.5 / SCALE),
		(-14.8 / SCALE, 13.2 / SCALE, 6.5 / SCALE),
	)
	#: Underside and top of the tray.
	span: tuple[float, float] = (1.6 / SCALE, 5.4 / SCALE)
	#: Edge radius of the tray.
	edge: float = 1.0 / SCALE
	#: Outline of the plinth in the gap, as half length, half width and corner radius.
	plinth: tuple[float, float, float] = (11.4 / SCALE, 10.6 / SCALE, 5.0 / SCALE)
	#: Underside and top of the plinth.
	plinth_span: tuple[float, float] = (4.2 / SCALE, 7.0 / SCALE)
	#: Cell of the mesh.
	cell: float = 0.05


#: The foot.
FOOT = FootDimensions()


@dataclass(frozen=True)
class WheelSet:
	"""The two rear wheels and their stub axles."""

	#: Place of the axle as (x, z).
	axle: tuple[float, float] = (11.5 / SCALE, 8.6 / SCALE)
	#: Middle of each wheel out from the side plane.
	out: float = 15.8 / SCALE
	#: Radius of the tyre.
	radius: float = 8.6 / SCALE
	#: Width of the tyre.
	width: float = 4.6 / SCALE
	#: Radius of the disc.
	disc_radius: float = 5.4 / SCALE
	#: Roundness of the shoulders.
	roundness: float = 0.5
	#: Grooves round the tread.
	grooves: int = 2
	#: Radius of the stub axle.
	stub: float = 1.6 / SCALE


#: The wheels.
WHEELS = WheelSet()


@dataclass(frozen=True)
class HandleDimensions:
	"""The bow of aluminium tube behind the body, its black sockets, its grip and the hook for the hose."""

	#: Radius of the tube.
	radius: float = 1.1 / SCALE
	#: Distance of each leg from the side plane.
	half: float = 8.6 / SCALE
	#: Where a leg starts inside the body, as (x, z).
	root: tuple[float, float] = (8.0 / SCALE, 24.0 / SCALE)
	#: The bend behind the body as (x, z, radius).
	knee: tuple[float, float, float] = (16.0 / SCALE, 36.0 / SCALE, 8.0 / SCALE)
	#: The bend into the bar as (x, z, radius).
	shoulder: tuple[float, float, float] = (17.0 / SCALE, 51.0 / SCALE, 3.6 / SCALE)
	#: Spacing of the sections of the tube.
	spacing: float = 0.1
	#: Radius of a socket.
	socket: float = 1.9 / SCALE
	#: How far a socket stands out of the body and reaches into it.
	socket_span: tuple[float, float] = (1.6 / SCALE, -1.2 / SCALE)
	#: Edge radius of a socket.
	socket_edge: float = 0.5 / SCALE
	#: Half length of the grip on the bar.
	grip_half: float = 5.6 / SCALE
	#: Radius of the grip.
	grip_radius: float = 1.8 / SCALE
	#: Grooves round the grip.
	grip_grooves: int = 5
	#: Height of the crossbar that carries the hook.
	bar_height: float = 40.8 / SCALE
	#: Radius of the crossbar.
	bar_radius: float = 0.7 / SCALE
	#: The peg from the crossbar as (x, z) of its two bends and its tip, under the upper turns of the bundle.
	hook: tuple[tuple[float, float], ...] = (
		(18.2 / SCALE, 39.4 / SCALE),
		(22.4 / SCALE, 39.4 / SCALE),
		(23.0 / SCALE, 41.2 / SCALE),
	)
	#: Radius of the hook and of its bend.
	hook_radius: tuple[float, float] = (0.7 / SCALE, 1.0 / SCALE)
	#: Length over which the tip of the hook rounds off.
	hook_tip: float = 0.8 / SCALE
	#: Share of its radius that the tip keeps at its very end.
	tip_share: float = 0.2


#: The handle.
HANDLE = HandleDimensions()


@dataclass(frozen=True)
class HoseDimensions:
	"""The pressure hose: out of the grip in a quarter turn into its bundle and from there into the back."""

	#: Radius of the hose.
	radius: float = 0.95 / SCALE
	#: Middle of the bundle in the plane that it rests on, which looks back.
	bundle: tuple[float, float, float] = (18.0 / SCALE, 0.0, 35.6 / SCALE)
	#: Mean radius of its turns.
	bundle_radius: float = 7.4 / SCALE
	#: Turns and turns side by side.
	turns: int = 5
	across: int = 3
	#: Angle at which the hose comes in, at the top, and at which it goes out, at the far side (degrees).
	angles_deg: tuple[float, float] = (90.0, 0.0)
	#: How far the turn into the bundle keeps to the way out of the grip and to the way into the ring.
	reaches: tuple[float, float] = (9.0 / SCALE, 7.0 / SCALE)
	#: Shares of that turn through which the line is led.
	through: tuple[float, ...] = (0.33, 0.67)
	#: From the bundle into the back of the body.
	out: tuple[tuple[float, float, float], ...] = (
		(16.0 / SCALE, 7.0 / SCALE, 27.0 / SCALE),
		(11.0 / SCALE, 5.0 / SCALE, 23.0 / SCALE),
	)
	#: Spacing of the sections.
	spacing: float = 0.1


#: The hose.
HOSE = HoseDimensions()


@dataclass(frozen=True)
class LanceDimensions:
	"""The aluminium tube from the head to the grip, with its knurled collar."""

	#: Lower end at the joint of the head.
	foot: tuple[float, float, float] = (-42.6 / SCALE, -7.0 / SCALE, 9.6 / SCALE)
	#: End of the straight barrel of the gun, from which it bends into its handle.
	head: tuple[float, float, float] = (-2.2 / SCALE, -7.0 / SCALE, 45.5 / SCALE)
	#: Radius of the tube.
	radius: float = 0.95 / SCALE
	#: Length of the straight barrel of the gun, back from that point.
	barrel: float = 16.0 / SCALE
	#: Radius of the collar.
	collar: float = 1.55 / SCALE
	#: Length of the collar.
	collar_length: float = 2.0 / SCALE
	#: Teeth round the collar and their depth.
	teeth: int = 36
	tooth: float = 0.12 / SCALE


#: The lance.
LANCE = LanceDimensions()


@dataclass(frozen=True)
class GunDimensions:
	"""The black pistol grip on the upper end of the lance. Places along its spine are shares of its length."""

	#: Length of the bend of the spine and of the straight foot of the handle after it.
	bend: float = 8.0 / SCALE
	tail: float = 1.0 / SCALE
	#: Heading of the handle in the side view, from +X toward +Z (degrees).
	handle_deg: float = 4.0
	#: The sections as rows of (share, half height in the side view, half width).
	sections: tuple[tuple[float, float, float], ...] = (
		(0.0, 1.45 / SCALE, 1.45 / SCALE),
		(0.12, 1.55 / SCALE, 1.6 / SCALE),
		(0.4, 1.95 / SCALE, 1.9 / SCALE),
		(0.66, 1.9 / SCALE, 1.65 / SCALE),
		(0.84, 1.75 / SCALE, 1.7 / SCALE),
		(1.0, 2.05 / SCALE, 1.9 / SCALE),
	)
	#: Exponent of the sections. Two is an ellipse, more is squarer.
	power: float = 2.4
	#: Number of sections between the two rounded ends and points round each.
	rings: int = 80
	segments: int = 48
	#: Radius of the edges of the two ends.
	ends: tuple[float, float] = (0.3 / SCALE, 0.7 / SCALE)
	#: Step along the spine and along the guard.
	step: float = 0.08
	#: How far guard and trigger reach into the underside.
	sink: float = 0.35 / SCALE
	#: Where the guard leaves the grip and where it comes back.
	guard_from_to: tuple[float, float] = (0.52, 0.97)
	#: The place that the arc of the guard runs through, as (share, depth under the spine).
	guard_bow: tuple[float, float] = (0.76, 4.8 / SCALE)
	#: Section of the guard as half thickness, half width and exponent.
	band: tuple[float, float, float] = (0.3 / SCALE, 0.7 / SCALE, 4.0)
	#: The trigger as its share, then (depth under the spine, way back) of the points it hangs through.
	trigger: tuple = (0.66, (2.8 / SCALE, -0.1 / SCALE), (3.8 / SCALE, 0.8 / SCALE))
	#: Section of the trigger.
	blade: tuple[float, float, float] = (0.6 / SCALE, 0.65 / SCALE, 2.4)
	#: Radius of the edges of the ends of guard and trigger.
	tip: float = 0.005


#: The gun.
GUN = GunDimensions()


@dataclass(frozen=True)
class HeadDimensions:
	"""The round patio head on the floor: a flat bell over a skirt of bristles, with a joint for the lance."""

	#: Middle on the floor.
	middle: tuple[float, float] = (-44.0 / SCALE, -7.0 / SCALE)
	#: Height of the underside of the rim, under which the bristles show.
	skirt: float = 3.0 / SCALE
	#: Height of the rim, of the raised disc and of the boss that carries the joint.
	heights: tuple[float, float, float] = (4.9 / SCALE, 5.8 / SCALE, 7.0 / SCALE)
	#: Radius of the rim, of the part line where the slope ends, of the raised disc and of the boss.
	radii: tuple[float, float, float, float] = (11.9 / SCALE, 7.4 / SCALE, 5.6 / SCALE, 2.5 / SCALE)
	#: Height of the top of the boss.
	boss_top: float = 7.9 / SCALE
	#: Radius of the edges of the rim, the upper one and the lower one.
	rim_edges: tuple[float, float] = (0.6 / SCALE, 0.45 / SCALE)
	#: Radius of the crisp edges of the disc and the boss.
	crisp: float = 0.25 / SCALE
	#: Radius of the black band inside the bristles.
	core: float = 10.0 / SCALE
	#: Each cheek of the joint as half its length at the foot, its distance from the pivot plane and its thickness.
	cheek: tuple[float, float, float] = (2.7 / SCALE, 1.5 / SCALE, 1.0 / SCALE)
	#: Radius of the rounded head of a cheek round the pivot.
	boss: float = 1.6 / SCALE
	#: Radius of the edges of the joint.
	joint_edge: float = 0.45 / SCALE
	#: Radius of the pin and how far its ends stand out of the cheeks.
	pin: tuple[float, float] = (0.7 / SCALE, 0.3 / SCALE)
	#: The steel neck as where it starts and ends up the lance from the pivot, and its radius.
	neck: tuple[float, float, float] = (0.6 / SCALE, 5.0 / SCALE, 1.25 / SCALE)


#: The patio head.
HEAD = HeadDimensions()


@dataclass(frozen=True)
class BristleDimensions:
	"""The bristles of the patio head."""

	#: Radius of each row on the floor.
	rows: tuple[float, ...] = (10.25 / SCALE, 10.75 / SCALE, 11.2 / SCALE)
	#: Distance between bristles along a row.
	pitch: float = 0.56 / SCALE
	#: Radius of a bristle where it leaves the bell and at its tip.
	root: float = 0.23 / SCALE
	tip: float = 0.16 / SCALE
	#: Sides round a bristle.
	sides: int = 7
	#: Most that a tip ends above the floor.
	uneven: float = 0.3 / SCALE
	#: How far a tip flares outward, give or take half of it.
	flare: float = 0.22 / SCALE
	#: The share of the flare that every tip has. The series adds up to a whole flare to it.
	flare_least: float = 0.5
	#: Step of the fixed series that lengths and leans are drawn from.
	series: float = 0.6180339887498949


#: The bristles.
BRISTLES = BristleDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The orange knob on the near flank."""

	#: Middle on the flank as (x, z).
	center: tuple[float, float] = (2.0 / SCALE, 27.0 / SCALE)
	#: Radius of the flange and its height over the skin.
	flange: tuple[float, float] = (3.4 / SCALE, 0.6 / SCALE)
	#: Radius of the body and the height of its face over the skin.
	body: tuple[float, float] = (2.7 / SCALE, 1.8 / SCALE)
	#: How much the body narrows to its face.
	taper: float = 0.2 / SCALE
	#: How far the knob reaches into the flank.
	root: float = 0.8 / SCALE
	#: Edge radius of flange and bar.
	edge: float = 0.28 / SCALE
	#: Edge radius of the face.
	round_edge: float = 0.6 / SCALE
	#: Length, width and height over the face of the grip bar.
	bar: tuple[float, float, float] = (4.8 / SCALE, 1.5 / SCALE, 0.9 / SCALE)
	#: Where the white pointer starts and ends out from the middle, and its width.
	pointer: tuple[float, float, float] = (0.5 / SCALE, 2.0 / SCALE, 0.45 / SCALE)
	#: Height of the pointer over the bar, in cm of the model.
	lift: float = 0.004
	#: Way that the pointer shows, from +X toward +Z (degrees).
	pointer_deg: float = 52.0
	#: Places of 0 and 1 from the middle, as (x, z).
	numbers: tuple[tuple[float, float], ...] = ((-2.9 / SCALE, 4.3 / SCALE), (2.9 / SCALE, 4.3 / SCALE))
	#: Cap height of the numbers.
	cap_height: float = 1.6 / SCALE


#: The knob.
KNOB = KnobDimensions()


@dataclass(frozen=True)
class GaugeDimensions:
	"""The pressure gauge beside the knob."""

	#: Middle on the flank as (x, z), on the level of the knob.
	center: tuple[float, float] = (-5.0 / SCALE, 27.0 / SCALE)
	#: Outer and inner radius of the rim and its height over the skin.
	rim: tuple[float, float, float] = (1.8 / SCALE, 1.4 / SCALE, 0.7 / SCALE)
	#: How far the gauge reaches into the flank.
	root: float = 0.8 / SCALE
	#: Edge radius at the foot of the rim.
	edge: float = 0.1 / SCALE
	#: Height of the face over the skin.
	face: float = 0.4 / SCALE
	#: Angle of the first and the last tick, from +X toward +Z (degrees).
	scale_deg: tuple[float, float] = (220.0, -40.0)
	#: Number of ticks.
	ticks: int = 7
	#: Where a tick starts and ends out from the middle, and its width.
	tick: tuple[float, float, float] = (0.85 / SCALE, 1.2 / SCALE, 0.16 / SCALE)
	#: Way that the needle shows (degrees).
	needle_deg: float = 115.0
	#: Length of the needle behind and before the middle, and its width.
	needle: tuple[float, float, float] = (0.3 / SCALE, 0.95 / SCALE, 0.2 / SCALE)
	#: Radius of the hub of the needle.
	hub: float = 0.25 / SCALE
	#: Segments round the hub.
	segments: int = 32
	#: Step between the layers of the marks over the face, in cm of the model.
	lift: float = 0.002


#: The gauge.
GAUGE = GaugeDimensions()


@dataclass(frozen=True)
class VentDimensions:
	"""The grille low on the near flank."""

	#: Middle of the grille as (x, z).
	center: tuple[float, float] = (-3.2 / SCALE, 10.2 / SCALE)
	#: Distance between holes.
	pitch: float = 2.1 / SCALE
	#: Number of columns and rows.
	count: tuple[int, int] = (4, 2)
	#: Radius of a hole.
	radius: float = 0.62 / SCALE
	#: Depth of the floor of a hole under the skin, in cm of the model.
	floor: float = 0.11


#: The grille low on the near flank.
VENTS = VentDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""The working pressure printed under the knob."""

	#: The words.
	text: str = "130 bar"
	#: Middle on the flank as (x, z).
	center: tuple[float, float] = (1.8 / SCALE, 21.0 / SCALE)
	#: Cap height.
	cap_height: float = 1.5 / SCALE
	#: Longest step along a letter, in cm of the model, so that it follows the flank.
	step: float = 0.05


#: The print.
RATING = RatingDimensions()


#: The pictures of the washer.
PRESSURE_WASHER_SHOTS = MappingProxyType(
	{
		"hero": Shot(
			rig="large",
			azimuth_deg=27.0,
			elevation_deg=15.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1456, 1260),
			# The lift on the faces turned left took the rim of the bell and the front to the tone of the light
			# ground. Turned down, with the key up to keep the middle tone. Neither is seen in a reflection.
			panel_gains=(("left-lift", 0.54), ("key", 1.133)),
		),
	}
)
