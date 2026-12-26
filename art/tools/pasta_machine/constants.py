"""Dimensions and camera shots of the hand crank pasta machine.

Units are cm of the model, which is built at 1 to 1.5: a length of the real machine is divided by 1.5, so
that it suits the lights of the studio. Z zero is the top of the base and the clamp hangs below it. The
rollers run along X, the front where the pasta comes out faces -Y, the dial sits on the cheek at -X and
the crank turns on the cheek at +X. Points written as (y, z) are in the side view.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner
from shared_types import Fit, Shot


@dataclass(frozen=True)
class CheekDimensions:
	"""The two cast plates that carry the rollers."""

	#: Distance of the inner faces from the middle.
	inner: float = 5.87
	#: Thickness.
	thickness: float = 1.07
	#: Outline in (y, z, fillet), from the front foot over the top to the rear foot.
	outline: tuple[Corner, ...] = (
		(-4.93, -0.03, 0.67),
		(-4.4, 3.67, 3.33),
		(-2.27, 9.33, 1.73),
		(3.07, 9.33, 1.73),
		(4.53, 4.33, 2.67),
		(4.93, -0.03, 0.67),
	)
	#: Edge radius of the outer face.
	outer_edge: float = 0.4
	#: Edge radius of the inner face.
	inner_edge: float = 0.1
	#: How far inside the outline the groove along the rim runs.
	rim: float = 0.64
	#: Width of the groove.
	groove: float = 0.15
	#: Depth of the groove.
	step: float = 0.2
	#: Radius of both lips of the groove.
	step_lip: float = 0.05
	#: Least corner radius of the field inside the rim.
	field_corner: float = 0.25


#: The cheeks.
CHEEKS = CheekDimensions()


@dataclass(frozen=True)
class ScrewDimensions:
	"""The two dark screws low on the cheek with the dial."""

	#: Distance of each from the middle along Y.
	spread: float = 3.1
	#: Height.
	height: float = 1.35
	#: Radius of a head.
	radius: float = 0.27


#: The screws.
SCREWS = ScrewDimensions()


@dataclass(frozen=True)
class BaseDimensions:
	"""The off-white plate that the machine stands on."""

	#: Half of the length along X and of the depth along Y.
	half: tuple[float, float] = (7.73, 5.73)
	#: Thickness. Its top is Z zero.
	height: float = 0.8
	#: Corner radius in plan.
	corner: float = 1.33
	#: Edge radius top and bottom. A little under the drawing's, to leave a flat for the print.
	edge: float = 0.2
	#: Middles of the four feet as distances from the middle along X and Y.
	foot_spread: tuple[float, float] = (6.75, 4.7)
	#: Radius of a foot.
	foot_radius: float = 0.65
	#: Height of a foot under the base.
	foot_height: float = 0.47
	#: Edge radius of a foot.
	foot_edge: float = 0.11


#: The base.
BASE = BaseDimensions()


@dataclass(frozen=True)
class PrintDimensions:
	"""The working width printed on the front of the base."""

	#: What is printed.
	text: str = "150 mm"
	#: Cap height.
	cap_height: float = 0.35
	#: Right end along X.
	right: float = 6.0


#: The print.
PRINT = PrintDimensions()


@dataclass(frozen=True)
class RollerDimensions:
	"""The two polished flat rollers at the top."""

	#: Radius.
	radius: float = 1.0
	#: Height of their axles.
	height: float = 7.6
	#: Positions of the axles along Y.
	places: tuple[float, float] = (-0.83, 1.3)
	#: Half of the length, short of the cheeks.
	half_length: float = 5.78
	#: Chamfer of the ends.
	chamfer: float = 0.08
	#: Radius of the axle that runs on into the cheeks.
	axle: float = 0.36


#: The flat rollers.
ROLLERS = RollerDimensions()


@dataclass(frozen=True)
class HousingDimensions:
	"""The satin sheet between the cheeks and the rolled bead along its upper front edge."""

	#: Half of the length along X.
	half_length: float = 5.84
	#: Side view as (y, z, fillet). The face falls back to the upper edge on a slant, which mirrors the bright
	#: room in front, and the top behind it is crowned.
	outline: tuple[Corner, ...] = (
		(-2.93, -0.03, 0.13),
		(4.0, -0.03, 0.13),
		(3.2, 6.12, 0.53),
		(0.3, 6.48, 6.0),
		(-1.62, 6.42, 0.1),
		(-2.7, 5.2, 0.3),
	)
	#: Edge radius of its ends.
	edge: float = 0.03
	#: Middle of the bead in (y, z).
	bead: tuple[float, float] = (-1.6, 6.38)
	#: Radius of the bead.
	bead_radius: float = 0.17


#: The housing.
HOUSING = HousingDimensions()


@dataclass(frozen=True)
class HoodDimensions:
	"""The hood over the cutter, one sheet bent once along its length."""

	#: Half of the length along X.
	half_length: float = 5.82
	#: Side view as (y, z, fillet): the outer face from the lower edge up the bowed front, round the bend and over
	#: the crowned top to the rear edge, and back along the inner face. The bowed front mirrors from the dark floor
	#: at its foot to the lit room above.
	outline: tuple[Corner, ...] = (
		(-5.72, 4.0, 0.02),
		(-5.87, 4.85, 3.5),
		(-5.76, 6.03, 0.73),
		(-4.2, 6.13, 5.0),
		(-2.75, 6.1, 0.03),
		(-2.753, 6.02, 0.03),
		(-4.21, 6.05, 4.92),
		(-5.682, 5.95, 0.65),
		(-5.79, 4.85, 3.42),
		(-5.64, 4.0, 0.02),
	)
	#: Side view of the return that is folded down at both ends.
	return_outline: tuple[Corner, ...] = (
		(-5.66, 4.0, 0.02),
		(-5.81, 4.85, 3.44),
		(-5.7, 5.96, 0.67),
		(-4.21, 6.07, 4.94),
		(-2.77, 6.04, 0.03),
		(-2.77, 5.6, 0.1),
		(-4.3, 5.45, 0.5),
		(-5.3, 4.9, 0.3),
		(-5.34, 3.95, 0.1),
	)
	#: Thickness of a return.
	return_thickness: float = 0.09
	#: Edge radius of the cut ends.
	edge: float = 0.02
	#: Middle of the rolled hem along the lower edge in (y, z).
	hem: tuple[float, float] = (-5.75, 4.0)
	#: Radius of the hem.
	hem_radius: float = 0.12


#: The hood.
HOOD = HoodDimensions()


@dataclass(frozen=True)
class CutterDimensions:
	"""Two rollers cut into rings, each one turned part, and the plates that hold their axles."""

	#: Axles of the upper and the lower roller in (y, z).
	axles: tuple[tuple[float, float], tuple[float, float]] = ((-4.8, 3.0), (-3.73, 1.47))
	#: Radius of a ring.
	radius: float = 0.833
	#: Radius at the floor of a gap.
	floor: float = 0.6
	#: Distance from one ring to the next.
	pitch: float = 0.56
	#: Width of a ring.
	width: float = 0.333
	#: Rings of the upper and of the lower roller, whose rings stand in the gaps of the upper one.
	rings: tuple[int, int] = (20, 19)
	#: Width and height of the chamfer on both edges of a ring.
	chamfer: float = 0.065
	#: Radius that eases the edges of the chamfers.
	edge: float = 0.02
	#: How far the dark core stands over the floor of a gap.
	core_proud: float = 0.004
	#: Segments round a roller.
	segments: int = 128
	#: Inner and outer face of an end plate, from the middle.
	plate: tuple[float, float] = (5.6, 5.85)
	#: Side view of an end plate as (y, z, fillet).
	plate_outline: tuple[Corner, ...] = (
		(-5.38, 2.65, 0.6),
		(-5.0, 3.6, 0.55),
		(-2.7, 3.9, 0.2),
		(-2.7, 0.9, 0.2),
		(-3.95, 0.88, 0.6),
	)
	#: Edge radius of an end plate.
	plate_edge: float = 0.05
	#: Radius of the axle between a roller and its plate.
	axle: float = 0.25


#: The cutter.
CUTTER = CutterDimensions()


@dataclass(frozen=True)
class DialDimensions:
	"""The thickness dial on the near cheek. Heights count from the face of the cheek outward."""

	#: Middle in (y, z).
	middle: tuple[float, float] = (0.27, 5.73)
	#: Radius of the flat ring.
	radius: float = 1.6
	#: Height of the flat ring.
	ring: float = 0.27
	#: Edge radius of the ring.
	ring_edge: float = 0.08
	#: Radius of the fluted knob.
	knob: float = 0.8
	#: Upper end of the flutes.
	flutes_top: float = 0.54
	#: Number of flutes.
	flutes: int = 24
	#: Depth of a flute.
	flute_depth: float = 0.09
	#: Radius of the cap over the flutes.
	cap: float = 0.7
	#: Upper end of the cap.
	cap_top: float = 0.68
	#: Edge radius of the cap.
	cap_edge: float = 0.09
	#: The figures round the ring.
	figures: str = "1234567"
	#: Angle of the first figure, counterclockwise from rightward as seen from outside (degrees). The figures run
	#: over the top and down the front side, where the knob does not hide them from the camera.
	first_deg: float = 150.0
	#: Angle from one figure to the next, clockwise (degrees).
	step_deg: float = 35.0
	#: Distance of the figures from the middle.
	figure_reach: float = 1.27
	#: Cap height of the figures.
	figure_height: float = 0.36
	#: Where the pointer on the cap starts and ends, from the middle.
	pointer: tuple[float, float] = (0.12, 0.58)
	#: Width of the pointer.
	pointer_width: float = 0.13
	#: Angle of the pointer (degrees). It stands on the fourth figure.
	pointer_deg: float = 45.0


#: The dial.
DIAL = DialDimensions()


@dataclass(frozen=True)
class CrankDimensions:
	"""The bush and hub on the far cheek, the bent arm and the orange knob on its pin."""

	#: Middle of the hub in (y, z).
	hub: tuple[float, float] = (0.13, 5.33)
	#: Radius of the black bush.
	bush_radius: float = 1.07
	#: How far the bush stands out from the face of the cheek.
	bush_height: float = 0.36
	#: Radius of the hub.
	hub_radius: float = 0.68
	#: Outer end of the hub along X.
	hub_end: float = 8.4
	#: Edge radius of bush and hub.
	edge: float = 0.1
	#: Radius of the arm.
	arm_radius: float = 0.4
	#: Start of the arm, inside the hub.
	start: tuple[float, float, float] = (7.85, 0.13, 5.33)
	#: Where it bends.
	bend: tuple[float, float, float] = (7.8, -0.95, 6.3)
	#: Radius of the bend.
	bend_radius: float = 1.2
	#: End of the arm, where the knob's pin leaves it.
	end: tuple[float, float, float] = (8.4, -3.73, 9.73)
	#: Distance between the stations of the arm.
	spacing: float = 0.08
	#: Radius of the collar where the arm leaves the hub, and its height over the hub.
	collar: tuple[float, float] = (0.55, 0.3)
	#: Radius of the round end of the arm that takes the pin.
	eye_radius: float = 0.47
	#: Radius of the steel washer under the knob, and its two ends along the pin from the end of the arm.
	washer: tuple[float, float, float] = (0.55, 0.3, 0.52)
	#: Profile of the knob as (along the pin from the end of the arm, radius), a smooth line.
	knob: tuple[tuple[float, float], ...] = (
		(0.52, 0.5),
		(0.66, 0.68),
		(0.98, 0.76),
		(1.62, 0.64),
		(2.8, 0.93),
		(3.62, 0.83),
		(3.95, 0.62),
		(4.02, 0.44),
	)
	#: Distance between the points of the knob's profile.
	knob_spacing: float = 0.04
	#: Radius of the button at the end of the pin.
	button: float = 0.37
	#: Height of the button over the end of the knob.
	button_height: float = 0.26


#: The crank.
CRANK = CrankDimensions()


@dataclass(frozen=True)
class ClampDimensions:
	"""The cast C under the front of the base with its screw, pressure plate and T bar."""

	#: Half of the width along X.
	half_width: float = 1.2
	#: Outline of the C in (y, z, fillet). The upper jaw is the base.
	outline: tuple[Corner, ...] = (
		(-5.2, -0.74, 0.12),
		(-5.2, -5.73, 0.75),
		(0.4, -5.73, 0.3),
		(0.4, -4.9, 0.3),
		(-4.35, -4.9, 0.55),
		(-4.35, -0.74, 0.12),
	)
	#: Edge radius of the casting.
	edge: float = 0.23
	#: Outline of the rib along the outer side of spine and lower arm.
	rib: tuple[Corner, ...] = (
		(-5.45, -0.8, 0.1),
		(-5.45, -5.98, 0.95),
		(0.15, -5.98, 0.13),
		(0.15, -5.5, 0.13),
		(-4.95, -5.5, 0.35),
		(-4.95, -0.8, 0.1),
	)
	#: Half of the width of the rib.
	rib_half: float = 0.32
	#: Edge radius of the rib.
	rib_edge: float = 0.12
	#: Outline of the web that shows where both sides are hollowed, as a C inside the other.
	web: tuple[Corner, ...] = (
		(-4.95, -1.25, 0.16),
		(-4.95, -5.48, 0.5),
		(-0.55, -5.48, 0.16),
		(-0.55, -5.14, 0.16),
		(-4.6, -5.14, 0.3),
		(-4.6, -1.25, 0.16),
	)
	#: Half of the thickness that is left in the hollowed web.
	web_half: float = 0.94
	#: Edge radius of the hollows.
	web_edge: float = 0.08
	#: Fillet between the rib, the boss and the casting.
	fillet: float = 0.12
	#: Position of the screw along Y.
	screw_y: float = -1.07
	#: Radius of the boss round the screw, and its lower and upper end.
	boss: tuple[float, float, float] = (0.78, -5.98, -4.72)
	#: Edge radius of the boss.
	boss_edge: float = 0.12
	#: Size of a cell of the mesh.
	cell: float = 0.045


#: The clamp.
CLAMP = ClampDimensions()


@dataclass(frozen=True)
class ScrewThreadDimensions:
	"""The steel screw, the plate on top of it and the T bar below."""

	#: Lower and upper end of the screw.
	span: tuple[float, float] = (-6.55, -3.4)
	#: Radius at the root of the thread.
	core: float = 0.33
	#: Height of the thread.
	depth: float = 0.13
	#: Rise of one turn.
	pitch: float = 0.34
	#: Segments round the screw.
	segments: int = 48
	#: Distance between rows of the mesh.
	row: float = 0.022
	#: Radius of the pressure plate.
	plate_radius: float = 1.13
	#: Lower and upper end of the plate.
	plate: tuple[float, float] = (-3.4, -2.98)
	#: Edge radius of the plate.
	plate_edge: float = 0.1
	#: Radius of the neck under the plate and where it starts.
	neck: tuple[float, float] = (0.45, -3.6)
	#: Radius of the head that the T bar goes through, and its lower and upper end.
	head: tuple[float, float, float] = (0.5, -6.95, -6.3)
	#: Height of the T bar.
	bar_height: float = -6.62
	#: Half of the length of the T bar.
	bar_half: float = 1.95
	#: Radius of the T bar.
	bar_radius: float = 0.23
	#: Radius of the knobs at its ends.
	bar_end: float = 0.34


#: The screw of the clamp.
SCREW_THREAD = ScrewThreadDimensions()

#: Camera setups of the pasta machine, by shot name.
PASTA_MACHINE_SHOTS = MappingProxyType(
	{
		# The front where the pasta comes out leads, the dial at the left and the crank up at the right.
		"hero": Shot(
			azimuth_deg=30.0,
			elevation_deg=22.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1340),
			# The largest off-white face looks left, so the lights stand 24 degrees further round to it than the -32
			# that the preset is made for.
			rig_azimuth_deg=-8.0,
			rig="box",
		),
	}
)
