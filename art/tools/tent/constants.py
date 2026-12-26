"""Dimensions and camera shots of the dome tent.

Units are cm of the model, whose tent is 17 cm long and suits the lights of the studio. It is
about one twelfth of a real two person tent. X runs along the long side, Y across it with the
door in the side at -Y, and Z up. The ground is Z zero.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot

from .types import Side

#: The four panels of the flysheet by name, counterclockwise from above, each with the corner it
#: starts at shared with the panel before it.
SIDES = MappingProxyType(
	{
		"front": Side(along=(1.0, 0.0), outward=(0.0, -1.0)),
		"right": Side(along=(0.0, 1.0), outward=(1.0, 0.0)),
		"back": Side(along=(-1.0, 0.0), outward=(0.0, 1.0)),
		"left": Side(along=(0.0, -1.0), outward=(-1.0, 0.0)),
	}
)


@dataclass(frozen=True)
class PlanDimensions:
	"""The floor of the tent, a rectangle whose sides are drawn in."""

	#: Half the length from corner to corner along X.
	half_length: float = 8.5
	#: Half the depth from corner to corner along Y.
	half_depth: float = 5.5
	#: How far the cloth of a side is drawn in halfway between two corners at the ground.
	hollow: float = 1.0


#: The plan.
PLAN = PlanDimensions()

#: The corner that each leg of a pole runs to, by name, as (X, Y).
CORNERS = MappingProxyType(
	{
		"front-left": (-PLAN.half_length, -PLAN.half_depth),
		"front-right": (PLAN.half_length, -PLAN.half_depth),
		"back-right": (PLAN.half_length, PLAN.half_depth),
		"back-left": (-PLAN.half_length, PLAN.half_depth),
	}
)


@dataclass(frozen=True)
class ArcDimensions:
	"""The curve that a bent pole takes, from a corner to the top, seen in its own upright plane."""

	#: How far the foot of a pole stands out beyond the corner of the cloth.
	reach: float = 0.3
	#: Height of the foot of a pole.
	foot: float = 0.15
	#: Height of the pole where the two cross.
	top: float = 8.1
	#: Angle of the pole against the ground at its foot (degrees).
	lean_deg: float = 82.0
	#: Length of the run over which a pole keeps that angle, which makes the wall steep.
	rise: float = 5.0
	#: Length of the run over which a pole stays nearly level at the top, which makes the roof round.
	crown: float = 6.0
	#: Step in tau over which the direction of a curve is taken.
	probe: float = 1e-5
	#: Halvings by which the place at a height is found.
	halvings: int = 40


#: The curve of the poles.
ARC = ArcDimensions()


@dataclass(frozen=True)
class ClothDimensions:
	"""The flysheet."""

	#: Height of its lower edge above the ground.
	hem: float = 0.35
	#: Distance from the middle of a pole to the cloth under it.
	stand: float = 0.21
	#: Share of half a panel over which its normals turn into those of the next, which softens a ridge.
	ridge: float = 0.07
	#: Faces of a panel from one ridge to the other.
	columns: int = 96
	#: Faces of a panel from the hem to the top.
	rows: int = 72
	#: Share of the pole arc at which the cloth ends under the hub.
	apex: float = 0.998
	#: Distance from the flysheet to the lining behind it.
	lining: float = 0.06
	#: Radius of the seam along a ridge.
	seam: float = 0.05
	#: Radius of the hem.
	hem_radius: float = 0.075


#: The flysheet.
CLOTH = ClothDimensions()


@dataclass(frozen=True)
class DoorDimensions:
	"""The arch cut into the front panel."""

	#: Position of its middle along X, a little toward the light.
	middle: float = -0.45
	#: Half its width at the hem.
	half_width: float = 3.25
	#: Height of its top above the ground.
	height: float = 5.7
	#: Power of the superellipse, 2 for a plain ellipse and more for straighter legs.
	squareness: float = 2.5
	#: Points at which the arch is traced before it is measured along its length.
	trace: int = 720
	#: Faces of the front panel along the arch.
	columns: int = 200
	#: Faces of the front panel from the arch to the ridges.
	rows: int = 48
	#: Share of those faces along the arch that run up one ridge. The rest fan out at the top.
	ridge_share: float = 0.34


#: The door.
DOOR = DoorDimensions()


@dataclass(frozen=True)
class ZipDimensions:
	"""The black zip round the door."""

	#: Radius of the zip.
	radius: float = 0.11
	#: Height of its middle above the cloth.
	lift: float = 0.04
	#: Share of the arch at which the slider sits.
	puller_share: float = 0.66
	#: Length of the slider along the zip and its width across it.
	slider: tuple[float, float] = (0.5, 0.38)
	#: Corner radius of the slider.
	slider_corner: float = 0.14
	#: How far the slider stands above the middle of the zip.
	slider_height: float = 0.21
	#: Radius of its edges.
	slider_edge: float = 0.05
	#: How far below the middle of the slider the upper end of the tag lies.
	tag_drop: float = 0.17
	#: Width and length of the tag.
	tag: tuple[float, float] = (0.26, 0.75)
	#: Radius of the round ends of the tag, as a share of its width.
	tag_round: float = 0.49
	#: Thickness of the tag.
	tag_thickness: float = 0.07
	#: Radius of its edges.
	tag_edge: float = 0.025


#: The zip.
ZIP = ZipDimensions()


@dataclass(frozen=True)
class RollDimensions:
	"""The door cloth rolled up left of the arch."""

	#: Radius of the roll.
	radius: float = 0.42
	#: Distance from the line of the arch to the middle of the roll.
	beside: float = 0.62
	#: Shares of the arch at which the roll begins and ends.
	span: tuple[float, float] = (0.045, 0.34)
	#: Height of the middle of the roll above the cloth, in radii, so that it lies pressed against it.
	sunk: float = 0.8
	#: Stations along the roll.
	stations: int = 96
	#: Step along the arch over which its direction is taken, as a share.
	probe: float = 0.002
	#: Length over which an end of the roll draws in.
	end: float = 0.14
	#: Share of the radius that is left at the very end.
	end_share: float = 0.85
	#: Share of the radius that is left under a band.
	cinch: float = 0.8
	#: Length on each side of a band over which the roll swells again.
	swell: float = 0.55
	#: Places of the two toggles, as shares of the roll.
	toggles: tuple[float, float] = (0.24, 0.76)
	#: Radius of the band of a toggle.
	band: float = 0.09
	#: Points round a band.
	segments: int = 48
	#: Length of the toggle that closes a band.
	pin_length: float = 0.62
	#: Radius of that toggle.
	pin_radius: float = 0.13
	#: Radius of the rounded ends of that toggle.
	pin_edge: float = 0.1
	#: How far the middle of a band stands off the roll.
	band_stand: float = 0.035
	#: How far the middle of a toggle stands off the roll.
	pin_stand: float = 0.17
	#: Radius of the welt along the outer edge of the rolled cloth, which shows that it is rolled.
	edge: float = 0.045
	#: Angle of that edge from the front at the foot of the roll and at its head (degrees).
	edge_turn: tuple[float, float] = (-50.0, 60.0)


#: The rolled door.
ROLL = RollDimensions()


@dataclass(frozen=True)
class HoodDimensions:
	"""The orange awning of the vent."""

	#: Half its width.
	half_width: float = 1.3
	#: Height of the middle of the seam that holds it.
	seat: float = 7.05
	#: How far the ends of the seam lie below its middle.
	arch: float = 0.3
	#: How far the lip stands out from the seam toward -Y.
	reach: float = 1.55
	#: Share of that reach that the ends of the lip fall short of the middle.
	round: float = 0.3
	#: How far the lip lies below the seam.
	drop: float = 0.22
	#: How much lower its ends lie than its middle.
	droop: float = 0.3
	#: Rise of the cloth between seam and lip.
	crown: float = 0.2
	#: Height of the seam above the flysheet.
	lift: float = 0.04
	#: Thickness of the cloth.
	thickness: float = 0.07
	#: Radius of the welt round sides and lip.
	welt: float = 0.065
	#: Faces across it.
	columns: int = 40
	#: Faces from the seam to the lip.
	rows: int = 16
	#: Radius of the strut.
	strut: float = 0.08
	#: Share of the way from seam to lip at which the strut holds it.
	strut_hold: float = 0.9
	#: Height at which the strut stands on the flysheet.
	strut_foot: float = 5.98
	#: Step over which the slope of the awning is taken.
	probe: float = 0.001


#: The hood.
HOOD = HoodDimensions()


@dataclass(frozen=True)
class VentDimensions:
	"""The dark opening under the hood."""

	#: Height of its middle above the ground.
	middle: float = 6.3
	#: Half its height.
	half_height: float = 0.24
	#: Half its width.
	half_width: float = 0.85
	#: Power of the superellipse of its outline.
	squareness: float = 4.0
	#: Smallest share of the width that its top and bottom rows keep.
	tip: float = 0.08
	#: Radius of the binding round it.
	rim: float = 0.05
	#: Height above the flysheet.
	lift: float = 0.03
	#: Faces along it.
	columns: int = 24
	#: Faces up it.
	rows: int = 12


#: The vent.
VENT = VentDimensions()


@dataclass(frozen=True)
class FloorDimensions:
	"""The groundsheet."""

	#: Height of the sheet above the ground.
	level: float = 0.06
	#: Height of the edge where it runs into a foot, still high enough that nothing shows between it and the hem.
	corner: float = 0.32
	#: Points of a side over which the edge rises again from there.
	dip: int = 4
	#: Height of its raised edge.
	edge: float = 0.7
	#: Distance from the flysheet in to that edge.
	inset: float = 0.3
	#: Radius of the welt on the edge.
	welt: float = 0.1
	#: Points along one side.
	columns: int = 40


#: The groundsheet.
FLOOR = FloorDimensions()


@dataclass(frozen=True)
class PoleDimensions:
	"""The two aluminium poles."""

	#: Radius of a pole.
	radius: float = 0.13
	#: Stations along one pole.
	stations: int = 160
	#: Radius of the hub where the poles cross.
	hub_radius: float = 0.46
	#: Height of the hub above the middle of the poles.
	hub_rise: float = 0.26
	#: Depth of the hub below the middle of the poles.
	hub_root: float = 0.24
	#: Radius of the edge of the hub.
	hub_edge: float = 0.16


#: The poles.
POLES = PoleDimensions()


@dataclass(frozen=True)
class ClipDimensions:
	"""The clips on the poles."""

	#: Where they sit on one leg, as shares of its length from the foot.
	shares: tuple[float, ...] = (0.17, 0.38, 0.59, 0.8)
	#: Places at which a leg is measured along its length.
	samples: int = 400
	#: Length of the collar along the pole.
	length: float = 0.36
	#: Thickness of the collar.
	wall: float = 0.08
	#: Radius of the edges.
	edge: float = 0.05
	#: Length of the tongue along the pole.
	tongue_length: float = 0.26
	#: How far the tongue reaches from the middle of the pole toward the cloth.
	tongue_reach: float = 0.23
	#: Thickness of the tongue.
	tongue_thickness: float = 0.16


#: The clips.
CLIP = ClipDimensions()


@dataclass(frozen=True)
class FootDimensions:
	"""The foot at a corner."""

	#: Radius of its round base.
	radius: float = 0.42
	#: Height of the base.
	height: float = 0.42
	#: Radius of its upper edge.
	edge: float = 0.14
	#: Radius of the eyelet beside it.
	eyelet: float = 0.24
	#: Radius of the wire of the eyelet.
	wire: float = 0.065
	#: Points round the eyelet.
	segments: int = 40


#: The feet.
FOOT = FootDimensions()


@dataclass(frozen=True)
class PegDimensions:
	"""The steel pegs in front of the tent."""

	#: Number of pegs.
	count: int = 6
	#: Position of the first along X.
	first: float = 2.3
	#: Distance from one to the next.
	pitch: float = 0.72
	#: Position along Y of their bent ends.
	near: float = -8.7
	#: Length from the point to the bend.
	length: float = 2.6
	#: Radius of the shaft.
	radius: float = 0.1
	#: Width of the hook.
	hook: float = 0.36
	#: Length of the end that comes back.
	barb: float = 0.34
	#: Radius of the bends of the hook.
	bend: float = 0.16
	#: Distance between the stations of the sweep.
	spacing: float = 0.04
	#: Length over which the point tapers.
	point: float = 0.55
	#: Share of the radius left at the very tip.
	blunt: float = 0.12


#: The pegs.
PEGS = PegDimensions()


@dataclass(frozen=True)
class SleeveDimensions:
	"""The repair sleeve."""

	#: Its middle on the ground as (X, Y).
	middle: tuple[float, float] = (7.2, -7.65)
	#: Length.
	length: float = 1.9
	#: Radius.
	radius: float = 0.3
	#: Radius of the bore.
	bore: float = 0.19
	#: Depth to which the bore is modelled at each end.
	depth: float = 0.5
	#: Radius of the edges.
	edge: float = 0.03
	#: Width of a ring.
	ring: float = 0.3
	#: How far a ring stands proud of the tube.
	ring_proud: float = 0.05
	#: Distance of a ring in from the end.
	ring_in: float = 0.05


#: The repair sleeve.
SLEEVE = SleeveDimensions()


TENT_SHOTS = MappingProxyType(
	{
		# From the front right, so that one pole draws the outline and the other comes down the middle.
		"hero": Shot(
			rig="large",
			azimuth_deg=-30.0,
			elevation_deg=16.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 860),
			panel_gains=(("left-lift", 0.5), ("right-lift", 0.05)),
		),
	}
)
