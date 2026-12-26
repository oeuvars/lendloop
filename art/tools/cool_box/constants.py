"""Dimensions and camera shots of the cool box.

Units are cm of the model, whose box is 16 cm long and suits the lights of the studio. It is
about one third of a real 30 litre box. X runs along the box, Y across it with the front at -Y,
and Z up. The floor is Z zero.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class BodyDimensions:
	"""The box under the lid. Its walls lean in toward the foot."""

	#: Width and depth at the top.
	top: tuple[float, float] = (15.4, 9.0)
	#: How far each wall has come in at the foot.
	draft: float = 0.35
	#: Corner radius in plan.
	corner: float = 1.3
	#: Height of the underside above the floor.
	foot: float = 0.25
	#: Height of the upper edge, under the seam.
	rim: float = 6.72
	#: Radius of the lower edge.
	lower_edge: float = 0.45
	#: Radius of the upper edge.
	upper_edge: float = 0.06
	#: Height of the band that stands proud round the top.
	band: float = 0.6
	#: How far that band stands proud.
	band_proud: float = 0.08
	#: Radius of its edges.
	band_edge: float = 0.05
	#: How far the black gasket of the seam lies inside the edge of the lid. It reaches past the walls,
	#: because the overhang of the lid would hide a gap set back with them.
	seam_setback: float = 0.03


#: The body.
BODY = BodyDimensions()


@dataclass(frozen=True)
class LidDimensions:
	"""The lid, with a shallow recess for the handle and a slight dome."""

	#: Width and depth.
	size: tuple[float, float] = (16.0, 9.6)
	#: Corner radius in plan.
	corner: float = 1.5
	#: Height of its underside, a seam above the body.
	foot: float = 6.82
	#: Height of the middle of its top.
	top: float = 8.8
	#: Rise of the dome over the edges.
	crown: float = 0.16
	#: Radius of the upper edge.
	upper_edge: float = 0.5
	#: Radius of the lower edge.
	lower_edge: float = 0.05
	#: Length and width of the recess under the handle.
	recess: tuple[float, float] = (8.2, 2.3)
	#: Corner radius of the recess.
	recess_corner: float = 0.8
	#: Depth of the recess.
	recess_depth: float = 0.24
	#: Width of its eased edge.
	recess_ease: float = 0.3
	#: Distance between the points round the lid.
	spacing: float = 0.11
	#: Segments across a rounded edge.
	edge_segments: int = 12
	#: Rings across the top, from its edge to the line down its middle.
	rings: int = 72


#: The lid.
LID = LidDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""The black bridge across the lid that a hand reaches under."""

	#: Length.
	length: float = 7.2
	#: Width across.
	width: float = 1.5
	#: Height above the floor of the recess.
	height: float = 1.3
	#: How far its legs go into the lid.
	sink: float = 0.15
	#: Length of a leg.
	leg: float = 1.0
	#: Height of the room for a hand.
	gap: float = 0.72
	#: Corner radius on top.
	crest: float = 0.9
	#: Corner radius under the bar.
	throat: float = 0.45
	#: Radius of the edges.
	edge: float = 0.22


#: The handle.
HANDLE = HandleDimensions()


@dataclass(frozen=True)
class LatchDimensions:
	"""The orange latch in the middle of the front, on a black plate that bridges the seam."""

	#: Width and height of the plate.
	plate: tuple[float, float] = (2.1, 1.92)
	#: Corner radius of the plate.
	plate_corner: float = 0.34
	#: Height of the middle of the plate.
	plate_middle: float = 6.75
	#: Distance of its face from the middle of the box toward the front.
	plate_face: float = 4.92
	#: Depth of the plate behind its face.
	plate_depth: float = 0.6
	#: Radius of the edges of the plate.
	plate_edge: float = 0.1
	#: Width and height of the latch.
	lever: tuple[float, float] = (1.6, 1.25)
	#: Corner radius of the latch.
	lever_corner: float = 0.29
	#: Height of the middle of the latch.
	lever_middle: float = 6.7
	#: How far the latch stands off the plate.
	lever_rise: float = 0.28
	#: Radius of its edges.
	lever_edge: float = 0.1
	#: Number of grip lines.
	lines: int = 3
	#: Height of the lowest line under the middle of the latch.
	line_start: float = -0.37
	#: Distance from one line to the next.
	line_pitch: float = 0.22
	#: Width and height of a line.
	line: tuple[float, float] = (1.0, 0.09)
	#: Depth of a line.
	line_depth: float = 0.07
	#: Radius of its lip.
	line_lip: float = 0.02


#: The latch.
LATCH = LatchDimensions()


@dataclass(frozen=True)
class HingeDimensions:
	"""The two hinges at the back."""

	#: Positions along X.
	places: tuple[float, float] = (-4.6, 4.6)
	#: Length of a hinge.
	length: float = 1.8
	#: Radius.
	radius: float = 0.27
	#: Radius of its ends.
	edge: float = 0.08


#: The hinges.
HINGE = HingeDimensions()


@dataclass(frozen=True)
class FootDimensions:
	"""The four black feet."""

	#: Distance of a foot from the middle of the box along X and along Y.
	places: tuple[float, float] = (5.9, 2.9)
	#: Radius.
	radius: float = 0.65
	#: Height, a little of which is inside the box.
	height: float = 0.32
	#: Radius of its edge.
	edge: float = 0.09


#: The feet.
FEET = FootDimensions()


@dataclass(frozen=True)
class DrainDimensions:
	"""The black drain cap low on the front, with a ring round it and a bar to turn it by."""

	#: Middle as (X, Z).
	middle: tuple[float, float] = (-5.5, 1.55)
	#: Radius of the ring.
	ring: float = 0.6
	#: Width of the ring.
	ring_width: float = 0.11
	#: Radius of the cap.
	cap: float = 0.4
	#: How far the cap stands off the wall.
	cap_rise: float = 0.2
	#: How far the ring stands off the wall.
	ring_rise: float = 0.09
	#: How far both are sunk into the wall.
	root: float = 0.06
	#: Radius of their edges.
	edge: float = 0.04
	#: Width and length of the slot in the cap, which points at the dot.
	slot: tuple[float, float] = (0.13, 0.56)
	#: Depth of the slot.
	slot_depth: float = 0.1
	#: Radius of its lip.
	slot_lip: float = 0.02
	#: Points round the cap.
	segments: int = 96
	#: Distance from the middle of the drain to the middle of a mark.
	mark_reach: float = 0.84
	#: Radius of the dot for closed and of the ring for open.
	mark: float = 0.09
	#: Width of the line of the ring.
	mark_line: float = 0.04
	#: Points round a mark.
	mark_segments: int = 32


#: The drain.
DRAIN = DrainDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""The capacity in dark print on the front."""

	#: What the listing promises.
	text: str = "30 l"
	#: Middle of the print as (X, Z).
	middle: tuple[float, float] = (0.0, 1.55)
	#: Height of its capitals.
	cap_height: float = 0.7


#: The rating.
RATING = RatingDimensions()


@dataclass(frozen=True)
class PackDimensions:
	"""One ice pack, standing on a long edge and leaning back."""

	#: Length and height.
	size: tuple[float, float] = (6.4, 4.4)
	#: Thickness.
	thickness: float = 1.1
	#: Corner radius seen from the face.
	corner: float = 1.0
	#: Radius of the edges of the faces.
	edge: float = 0.25
	#: Width and depth of the step cut out of the upper right corner, in which the cap sits.
	notch: tuple[float, float] = (1.1, 0.55)
	#: Radius of the corners of that step.
	notch_corner: float = 0.3
	#: Number of ribs on the face.
	ribs: int = 4
	#: Height of the lowest rib above the lower edge.
	rib_start: float = 0.95
	#: Distance from one rib to the next.
	rib_pitch: float = 0.74
	#: Length and width of a rib.
	rib: tuple[float, float] = (4.0, 0.34)
	#: How far a rib stands proud.
	rib_rise: float = 0.11
	#: Radius of its edge.
	rib_edge: float = 0.07
	#: Radius of the neck under the cap.
	neck: float = 0.27
	#: Height of the neck above the floor of the step.
	neck_rise: float = 0.17
	#: Radius of the cap.
	cap: float = 0.38
	#: Height of the cap, which ends a hair above the upper edge of the pack.
	cap_rise: float = 0.4
	#: How far the neck is sunk into the pack.
	cap_root: float = 0.15
	#: Radius of the edges of neck and cap.
	cap_edge: float = 0.07


#: The ice packs.
PACK = PackDimensions()


@dataclass(frozen=True)
class Stance:
	"""Where one pack stands."""

	#: Position of its middle along X.
	x: float
	#: Position along Y of the lower edge of its back.
	back: float
	#: How far it leans back from upright (degrees).
	lean_deg: float


#: The first pack leans on the front of the box near its right corner. The second leans on the first, a
#: little more, so that its upper part rests on that face while its lower edge stands clear of it.
STANCES = MappingProxyType(
	{
		"first": Stance(x=8.35, back=-5.11, lean_deg=9.0),
		"second": Stance(x=13.5, back=-6.43, lean_deg=12.0),
	}
)

COOL_BOX_SHOTS = MappingProxyType(
	{
		# From the front right, so that the end of the box and both packs are seen.
		"hero": Shot(
			rig="large",
			azimuth_deg=-28.0,
			elevation_deg=17.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1066),
			panel_gains=(("left-lift", 0.6),),
		),
	}
)
