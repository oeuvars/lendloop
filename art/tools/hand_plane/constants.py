"""Dimensions and camera shots of the bench plane.

Units are cm and the plane is built at its real size. The sole lies on Z zero with its
toe toward -X, and the camera stands on the -Y side.

The iron, what lies on it and what hangs from them are measured on the slope: u runs up
the iron from the slope's origin, v across it along Y and n stands square on it.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner
from shared_types import Fit, Shot


@dataclass(frozen=True)
class SlopeDimensions:
	"""The plane in which the iron lies."""

	#: A point of the face that the iron lies on, as (x, z).
	origin: tuple[float, float] = (-0.9, 1.6)
	#: Rise of the iron from the sole (degrees).
	angle_deg: float = 45.0


#: The slope of the iron.
SLOPE = SlopeDimensions()


@dataclass(frozen=True)
class SoleDimensions:
	"""The ground steel sole."""

	#: Length along X and width along Y.
	size: tuple[float, float] = (24.0, 6.6)
	#: Height.
	height: float = 0.5
	#: Corner radius in plan.
	corner: float = 0.8
	#: Leg of the chamfer round the upper and the lower edge.
	chamfer: float = 0.08
	#: How far the middle of the flank stands out past its ends.
	belly: float = 0.02
	#: Steps of the belly.
	belly_steps: int = 10


#: The sole.
SOLE = SoleDimensions()


@dataclass(frozen=True)
class CastingDimensions:
	"""The off-white casting: two cheeks, the bed between them and a boss under each handle."""

	#: The side view of a cheek as (x, z, radius). Its ends run past the plan, which makes the end faces.
	cheek: tuple[Corner, ...] = (
		(-12.6, 0.1, 0.1),
		(-12.6, 1.45, 0.6),
		(-8.0, 1.8, 2.0),
		(-4.4, 4.6, 1.6),
		(0.6, 4.8, 1.6),
		(4.6, 2.2, 2.4),
		(11.2, 1.9, 0.8),
		(12.6, 1.8, 0.4),
		(12.6, 0.1, 0.1),
	)
	#: Distance of the inner face of a cheek from the middle of the plane.
	cheek_inside: float = 2.7
	#: How far the casting keeps inside the sole's outline, all round.
	inside_sole: float = 0.05
	#: Edge radius of the cheeks, and of the casting round its outline.
	edge: float = 0.27
	#: Height of the underside, which leaves a fine dark line over the sole.
	bottom: float = 0.56
	#: Edge radius of the underside.
	bottom_edge: float = 0.06
	#: Top of the bed, which reaches down to the underside and closes toe and heel.
	bed: float = 1.0
	#: Fillet between bed and cheek.
	fillet: float = 0.5
	#: Middle along X and half sizes along X and Y of the boss under the knob and of the one under the tote.
	bosses: tuple[tuple[float, float, float], ...] = ((-7.8, 1.6, 1.6), (8.8, 2.55, 1.75))
	#: Top of a boss.
	boss_top: float = 1.12
	#: Edge radius of a boss.
	boss_edge: float = 0.12
	#: Fillet between a boss and the bed.
	boss_fillet: float = 0.3
	#: Size of a cell of the mesh.
	cell: float = 0.058
	#: How far the field is sampled beyond the casting.
	clearance: float = 0.12


#: The casting.
CASTING = CastingDimensions()


@dataclass(frozen=True)
class MouthDimensions:
	"""The slot in the bed that the iron goes through."""

	#: Front and rear along X. The front 0.7 stays open ahead of the iron.
	span: tuple[float, float] = (-3.0, -1.5)
	#: Width, which leaves the rounding of its edge clear of the cheeks.
	width: float = 5.14
	#: Corner radius in plan.
	corner: float = 0.18
	#: Edge radius of the slot.
	edge: float = 0.12
	#: Height of the dark floor, just over the sole.
	floor: float = 0.53
	#: Thickness of the floor.
	floor_thickness: float = 0.02
	#: Edge radius of that floor.
	floor_bevel: float = 0.005


#: The mouth.
MOUTH = MouthDimensions()


@dataclass(frozen=True)
class FrogDimensions:
	"""The black casting that carries the iron."""

	#: The side view as (x, z, radius): a face just under the iron, a flat top and an upright rear.
	side: tuple[Corner, ...] = (
		(-1.72, 0.75, 0.08),
		(0.93, 3.4, 0.3),
		(4.7, 3.4, 0.3),
		(4.7, 0.75, 0.08),
	)
	#: Width, a little less than the iron's.
	width: float = 4.6
	#: Edge radius.
	edge: float = 0.2
	#: The side view of the rib along the middle, which reaches up behind the iron, as (x, z, radius).
	rib: tuple[Corner, ...] = (
		(0.4, 1.4, 0.1),
		(1.9, 4.36, 0.15),
		(2.6, 3.9, 0.3),
		(2.6, 1.4, 0.1),
	)
	#: Width of the rib.
	rib_width: float = 0.7
	#: Fillet between rib and frog.
	rib_fillet: float = 0.2
	#: Size of a cell of the mesh.
	cell: float = 0.055
	#: How far the field is sampled beyond the frog.
	clearance: float = 0.12


#: The frog.
FROG = FrogDimensions()


@dataclass(frozen=True)
class IronDimensions:
	"""The iron and the chip breaker on it."""

	#: Lower and upper end of the iron along the slope.
	span: tuple[float, float] = (-1.9, 9.8)
	#: Width.
	width: float = 5.1
	#: Thickness.
	thickness: float = 0.32
	#: Radius of the upper corners.
	corner: float = 0.5
	#: Radius of the lower corners, hidden in the mouth.
	cut_corner: float = 0.05
	#: Edge radius.
	edge: float = 0.04
	#: The side view of the chip breaker as (u, n, radius), with its curl at the lower end.
	breaker: tuple[Corner, ...] = (
		(-1.65, 0.322, 0.04),
		(-1.2, 0.58, 0.25),
		(-0.7, 0.502, 0.3),
		(8.0, 0.502, 0.05),
		(8.0, 0.322, 0.05),
	)
	#: Edge radius of the chip breaker.
	breaker_edge: float = 0.03


#: The iron.
IRON = IronDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The lever cap."""

	#: Its face as (u, v, radius), wide at the foot and waisted to its head.
	outline: tuple[Corner, ...] = (
		(-0.8, -2.45, 1.2),
		(3.2, -2.42, 2.0),
		(6.2, -1.7, 2.0),
		(8.6, -1.7, 1.2),
		(8.6, 1.7, 1.2),
		(6.2, 1.7, 2.0),
		(3.2, 2.42, 2.0),
		(-0.8, 2.45, 1.2),
	)
	#: Underside, on the chip breaker.
	underside: float = 0.505
	#: Top at the long edges.
	edge_top: float = 0.85
	#: How far the middle stands over that.
	crown: float = 0.25
	#: Half width at which the crown has come down to the edge top.
	crown_half_width: float = 2.45
	#: Edge radius of the face.
	edge: float = 0.16
	#: Edge radius of the underside and of the keyhole.
	small_edge: float = 0.085
	#: Middle of the round of the keyhole along u.
	keyhole: float = 4.4
	#: Radius of the round of the keyhole.
	keyhole_radius: float = 0.62
	#: Length of the slot from the middle of the round toward the head, and its width.
	slot: tuple[float, float] = (0.98, 0.55)
	#: Corner radius of the slot.
	slot_corner: float = 0.2
	#: Fillet between slot and round.
	slot_fillet: float = 0.1
	#: Depth of the seat under the middle of the face.
	seat: float = 0.35
	#: Radius of the screw's flat pan head.
	screw_radius: float = 0.48
	#: Edge radius of the screw.
	screw_edge: float = 0.09
	#: How far the flat top of the screw lies below the middle of the face.
	screw_sink: float = 0.03
	#: Width and depth of the slot of the screw.
	screw_slot: tuple[float, float] = (0.14, 0.14)
	#: Edge radius of the slot.
	screw_slot_edge: float = 0.045
	#: Turn of the slot from the line up the iron (degrees).
	screw_turn_deg: float = 64.0
	#: Size of a cell of the screw's mesh.
	screw_cell: float = 0.022
	#: Size of a cell of the mesh.
	cell: float = 0.04
	#: How far the field is sampled beyond the cap.
	clearance: float = 0.12


#: The lever cap.
CAP = CapDimensions()


@dataclass(frozen=True)
class CamDimensions:
	"""The orange cam lever, closed: flat on the crown of the cap, between two steel cheeks on a pin."""

	#: The side view as (u, n, radius): flat underneath with a lip at the free end, falling on top.
	side: tuple[Corner, ...] = (
		(5.55, 1.105, 0.08),
		(8.1, 1.105, 0.6),
		(8.65, 1.355, 0.07),
		(8.6, 1.56, 0.09),
		(8.0, 1.46, 0.8),
		(6.4, 1.76, 1.0),
		(5.55, 1.68, 0.3),
	)
	#: Width.
	width: float = 1.6
	#: Corner radius of both ends in plan.
	end_corner: float = 0.7
	#: Edge radius underneath and on top.
	edges: tuple[float, float] = (0.07, 0.3)
	#: How far the top falls from the middle to the sides.
	crown: float = 0.1
	#: Height over the underside at which that fall has its full depth.
	crown_rise: float = 0.6
	#: Size of a cell of the mesh.
	cell: float = 0.032
	#: How far the field is sampled beyond the lever.
	clearance: float = 0.1
	#: The pin's place as (u, n).
	pin: tuple[float, float] = (6.1, 1.45)
	#: Radius of the pin.
	pin_radius: float = 0.19
	#: Half of the length of the pin.
	pin_half_length: float = 1.2
	#: Edge radius of the pin's ends.
	pin_edge: float = 0.05
	#: Inner and outer face of a cheek of the cap, as distances from the middle.
	cheek_across: tuple[float, float] = (0.82, 1.17)
	#: Half the length of a cheek along u at its foot and at its round top, round the pin.
	cheek_half_length: tuple[float, float] = (0.8, 0.38)
	#: Foot and top of a cheek along n. The foot is sunk into the cap.
	cheek_rise: tuple[float, float] = (0.85, 1.88)
	#: Corner radius of a cheek's foot.
	cheek_foot_corner: float = 0.1
	#: Edge radius of a cheek.
	cheek_edge: float = 0.07


#: The cam lever.
CAM = CamDimensions()


@dataclass(frozen=True)
class WheelDimensions:
	"""The knurled wheel on its thread, which sets the depth of the cut."""

	#: Distance of the thread's axis from the face of the iron, behind it.
	behind: float = -2.45
	#: Where the thread starts, inside the frog, and ends, along u.
	thread_span: tuple[float, float] = (3.6, 6.9)
	#: Radius of the thread and depth of its turns.
	thread: tuple[float, float] = (0.24, 0.045)
	#: Distance from one turn to the next.
	pitch: float = 0.17
	#: Shares of a pitch at which the crest of a turn starts and ends.
	crest: tuple[float, float] = (0.35, 0.65)
	#: Lower and upper face of the wheel along u.
	span: tuple[float, float] = (5.5, 6.4)
	#: Radius of the wheel.
	radius: float = 1.35
	#: Radius of the hole of the knurled rim, which the web fills.
	inner: float = 0.95
	#: Teeth of the knurl.
	teeth: int = 56
	#: Depth of a tooth.
	tooth_depth: float = 0.08
	#: Half of the thickness of the web inside the rim.
	web: float = 0.16
	#: Radius and half length of the hub.
	hub: tuple[float, float] = (0.5, 0.4)
	#: Edge radius of hub, web and thread ends.
	edge: float = 0.06
	#: Segments round the thread.
	segments: int = 48


#: The depth wheel.
WHEEL = WheelDimensions()


@dataclass(frozen=True)
class SideLeverDimensions:
	"""The slim steel tongue behind the iron that squares it, with a round end past its head."""

	#: Lower end along u, hidden in the rib.
	start: float = 3.4
	#: Middle of the round end along u.
	head: float = 10.5
	#: Radius of the round end.
	head_radius: float = 0.52
	#: Width of the tongue.
	width: float = 0.56
	#: Back and front of the tongue along n.
	depth: tuple[float, float] = (-0.45, -0.17)
	#: Corner radius of the tongue's lower end.
	corner: float = 0.15
	#: Fillet between tongue and round end.
	fillet: float = 0.25
	#: Edge radius.
	edge: float = 0.08
	#: Size of a cell of the mesh.
	cell: float = 0.038
	#: How far the field is sampled beyond the lever.
	clearance: float = 0.1


#: The side lever.
SIDE_LEVER = SideLeverDimensions()


@dataclass(frozen=True)
class StampDimensions:
	"""The width of the iron, printed on the near cheek toward the toe."""

	#: What it says.
	text: str = "50 mm"
	#: Cap height.
	cap_height: float = 0.55
	#: Middle of the print as (x, z).
	center: tuple[float, float] = (-9.55, 1.07)


#: The print.
STAMP = StampDimensions()


@dataclass(frozen=True)
class ToteDimensions:
	"""The rear handle: oval sections square to a curved line that leans back at the top."""

	#: (x, z, half depth toward the toe, half depth toward the heel, half width) from foot to head.
	stations: tuple[tuple[float, float, float, float, float], ...] = (
		(8.8, 0.95, 2.35, 2.35, 1.5),
		(8.62, 1.7, 1.98, 1.95, 1.35),
		(8.42, 3.1, 1.55, 1.55, 1.17),
		(8.25, 4.6, 1.45, 1.48, 1.15),
		(8.3, 6.0, 1.5, 1.55, 1.17),
		(8.85, 7.4, 1.5, 1.6, 1.2),
		(9.5, 8.45, 1.55, 1.65, 1.22),
		(9.85, 9.0, 2.25, 1.55, 1.15),
	)
	#: Height of the dome over the last station.
	crown: float = 0.95
	#: Share of the last section that is left where the dome ends at the counterbore.
	crown_share: float = 0.52
	#: Radius of the counterbore.
	bore_radius: float = 0.45
	#: Depth of the counterbore.
	bore_depth: float = 0.28
	#: Radius of the nut in it.
	nut_radius: float = 0.36
	#: Edge radius of the nut.
	nut_edge: float = 0.07
	#: Radius of the dome of the nut.
	nut_dome: float = 0.8
	#: Segments round a section.
	segments: int = 128
	#: Largest step between sections.
	spacing: float = 0.12
	#: Steps of the dome.
	crown_steps: int = 20
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 45.0


#: The tote.
TOTE = ToteDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The turned front handle: a foot, and from there one smooth pear up to the nut."""

	#: Where its axis stands along X.
	x: float = -7.8
	#: Height of its foot, sunk into the boss.
	foot: float = 1.05
	#: Radius of the foot.
	foot_radius: float = 1.35
	#: Height of the upright edge of the foot.
	foot_height: float = 0.45
	#: Edge radius under the foot.
	foot_edge: float = 0.14
	#: (height over the foot, radius) from the top of the foot through the neck and the head to the nut.
	pear: tuple[tuple[float, float], ...] = (
		(0.45, 1.35),
		(0.72, 1.16),
		(1.1, 0.9),
		(1.7, 0.78),
		(2.4, 0.88),
		(3.25, 1.44),
		(4.15, 1.85),
		(4.95, 1.7),
		(5.48, 1.2),
		(5.72, 0.5),
	)
	#: Points of the pear.
	pear_steps: int = 120
	#: Height of the floor of the nut's recess and its radius.
	recess: tuple[float, float] = (5.5, 0.45)
	#: Edge radius of the lip and of the floor of the recess.
	lip: float = 0.02
	#: Radius of the nut.
	nut_radius: float = 0.38
	#: Height over the foot at which the nut ends.
	nut_top: float = 5.74
	#: Edge radius of the nut.
	nut_edge: float = 0.08
	#: Radius of the dome of the nut.
	nut_dome: float = 0.9


#: The knob.
KNOB = KnobDimensions()

#: Camera setups of the bench plane.
PLANE_SHOTS = MappingProxyType(
	{
		"hero": Shot(
			azimuth_deg=34.0,
			elevation_deg=22.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1090),
			rig_azimuth_deg=-32.0,
			rig="box",
			# The black card above shades the inside of the tray to grey, so here it lights the casting too.
			panel_gains=(("top-card", 1.4),),
			panel_links=(("top-card", ("cam-lever", "body")),),
		),
	}
)
