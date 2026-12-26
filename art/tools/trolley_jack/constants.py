"""Dimensions and camera shots of the trolley jack.

Units are cm of the model, which is about 23 cm from the saddle to the end of the handle and
suits the lights of the studio. It is about one fifth of a real 2 tonne jack. X runs along the
jack with the saddle at -X and the handle toward +X, Y across it with the near side at -Y, and
Z up. The floor is Z zero.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from fittings.types import WheelSpec
from materials.types import Finish
from shared_types import Fit, Shot

#: The two sides of the jack by name, as the sign of their Y.
SIDES = MappingProxyType({"near": -1.0, "far": 1.0})


@dataclass(frozen=True)
class PlateDimensions:
	"""The two side plates, as one sees them from the side."""

	#: Distance of the middle of a plate from the middle of the jack.
	offset: float = 2.6
	#: Thickness of a plate.
	thickness: float = 0.36
	#: Radius of the edges of a plate.
	edge: float = 0.1
	#: Position of the front end.
	front: float = -6.2
	#: Position of the back end.
	back: float = 5.6
	#: Height of the lower edge.
	sill: float = 0.9
	#: Height of the lower edge at the front, where it dips to hold the axle of the wheels.
	toe: float = 0.66
	#: Where the lower edge starts to rise from the toe.
	toe_from: float = -4.9
	#: Where it reaches the sill.
	toe_to: float = -3.6
	#: Height of the upper edge at the front.
	front_top: float = 2.4
	#: Height of the upper edge at the back.
	back_top: float = 3.5
	#: Where the upper edge starts to rise from the front height.
	rise_from: float = -3.4
	#: Where it reaches the back height.
	rise_to: float = 2.2
	#: Points along each soft step of an edge.
	step_points: int = 32
	#: Corner radius at the foot of the front end.
	front_foot: float = 0.55
	#: Corner radius at the top of the front end.
	front_head: float = 0.75
	#: Corner radius at the top of the back end.
	back_head: float = 1.1
	#: Corner radius at the foot of the back end.
	back_foot: float = 0.8


#: The side plates.
PLATES = PlateDimensions()


@dataclass(frozen=True)
class RodDimensions:
	"""The steel rods across the plates, each with a button head outside each plate."""

	#: Radius of a rod.
	radius: float = 0.32
	#: Radius of a button head.
	head_radius: float = 0.36
	#: Position of the front rod as (X, Z), low enough for the arm to come down over it.
	front: tuple[float, float] = (-2.4, 1.5)


#: The rods.
RODS = RodDimensions()


@dataclass(frozen=True)
class ArmDimensions:
	"""The lifting arm, a solid bar that tapers from its pivot to the saddle."""

	#: Position of the pivot as (X, Z). The pivot is a rod across the plates.
	pivot: tuple[float, float] = (3.0, 2.4)
	#: Position of the axis of the arm under the saddle as (X, Z).
	nose: tuple[float, float] = (-4.9, 3.9)
	#: How far the arm runs on behind its pivot.
	tail: float = 0.45
	#: Width and depth at the pivot end.
	root_section: tuple[float, float] = (2.5, 1.45)
	#: Width and depth under the saddle.
	nose_section: tuple[float, float] = (1.6, 0.96)
	#: Corner radius of the section.
	corner: float = 0.24
	#: How far the middle of the upper and lower face stands out, as a share of the width.
	crown: float = 0.07
	#: Points across half a crowned face.
	crown_points: int = 6
	#: Depth of the groove along each side.
	groove_depth: float = 0.16
	#: Height of the groove as a share of the depth of the section.
	groove_share: float = 0.32
	#: Corner radius of the groove.
	groove_corner: float = 0.07
	#: Radius of the edges at the ends.
	edge: float = 0.06
	#: Radius of the pin that the saddle turns on.
	pin_radius: float = 0.4
	#: How far the pin stands out of each side of the arm.
	pin_overhang: float = 0.14
	#: Radius of the edges of the pin.
	pin_edge: float = 0.08
	#: Radius of the stem under the saddle.
	stem_radius: float = 0.45


#: The arm.
ARM = ArmDimensions()


@dataclass(frozen=True)
class SaddleDimensions:
	"""The round cup on the arm and the rubber pad in it. Heights count from the underside of the cup."""

	#: Position of the middle of the underside as (X, Z).
	seat: tuple[float, float] = (-4.9, 4.5)
	#: Radius of the cup.
	radius: float = 1.5
	#: Height of the rim of the cup.
	height: float = 0.62
	#: Width of the rim.
	wall: float = 0.2
	#: Height of the floor inside the cup.
	floor: float = 0.4
	#: Radius of the lower edge of the cup.
	belly: float = 0.3
	#: Radius of the edges of the rim.
	lip: float = 0.07
	#: Gap between the pad and the rim.
	gap: float = 0.04
	#: Height of the face of the pad.
	pad_height: float = 0.82
	#: Radius of the edge of the pad.
	pad_edge: float = 0.1
	#: Radii of the middles of the grooves in the face of the pad, from the outside in.
	rings: tuple[float, ...] = (0.98, 0.66, 0.34)
	#: Width of a groove.
	ring_width: float = 0.12
	#: Depth of a groove.
	ring_depth: float = 0.07
	#: Radius of the edges of a groove.
	ring_edge: float = 0.035


#: The saddle.
SADDLE = SaddleDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""The socket, the handle in two lengths and its grip. Distances run along the handle from the pivot."""

	#: Pivot of the socket as (X, Z).
	pivot: tuple[float, float] = (4.6, 3.0)
	#: Rise of the handle from level (degrees).
	rise_deg: float = 22.0
	#: Where the socket starts and ends.
	socket: tuple[float, float] = (-1.25, 1.15)
	#: Radius of the socket.
	socket_radius: float = 0.66
	#: Radius of the edges of the socket.
	socket_edge: float = 0.12
	#: Radius of the tube.
	radius: float = 0.42
	#: Where the collar between the two lengths starts and ends.
	collar: tuple[float, float] = (5.9, 6.6)
	#: Radius of the collar.
	collar_radius: float = 0.54
	#: Radius of the edges of the collar.
	collar_edge: float = 0.1
	#: Where the grip starts and ends.
	grip: tuple[float, float] = (9.4, 13.0)
	#: Radius of the grip.
	grip_radius: float = 0.62
	#: Number of grooves round the grip.
	grooves: int = 4
	#: How far one turned part is sunk into another.
	sink: float = 0.15


#: The handle.
HANDLE = HandleDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The release knob round the tube above the socket."""

	#: Where the knob starts and ends along the handle.
	span: tuple[float, float] = (1.25, 2.3)
	#: Radius of the knob.
	radius: float = 0.85
	#: Radius of the edges of the knob.
	edge: float = 0.18


#: The release knob.
KNOB = KnobDimensions()

#: A small wheel in front, solid, with a steel disc. It is given for the near side.
FRONT_WHEEL = WheelSpec(
	name="front-wheel",
	middle=(-5.2, -3.2, 1.0),
	axle=(0.0, -1.0, 0.0),
	radius=1.0,
	width=0.65,
	disc_radius=0.56,
	roundness=0.6,
	disc_finish=Finish.SATIN_STEEL,
)

#: A castor at the back, smaller than the front wheels. It is given for the near side.
REAR_WHEEL = WheelSpec(
	name="rear-wheel",
	middle=(5.2, -3.25, 0.8),
	axle=(0.0, -1.0, 0.0),
	radius=0.8,
	width=0.6,
	disc_radius=0.44,
	roundness=0.6,
	disc_finish=Finish.SATIN_STEEL,
)


@dataclass(frozen=True)
class AxleDimensions:
	"""The front axle and the washers that keep its wheels off the plates."""

	#: Radius of the axle.
	radius: float = 0.14
	#: Radius of a washer.
	washer_radius: float = 0.3
	#: Width of a washer, which leaves a thin seam before the hub of its wheel.
	washer: float = 0.1
	#: Radius of the edges of a washer.
	washer_edge: float = 0.03


#: The front axle.
AXLE = AxleDimensions()


@dataclass(frozen=True)
class CastorDimensions:
	"""The steel fork of a rear castor, fixed to the outside of its plate."""

	#: Thickness of a cheek.
	cheek: float = 0.13
	#: Room between a cheek and the tyre.
	room: float = 0.03
	#: Height of the top of the fork.
	top: float = 2.0
	#: Height of the underside of the bridge over the wheel.
	bridge: float = 1.7
	#: How far the top of the bridge lies under the top of the cheeks, so that no two faces share a plane.
	step: float = 0.05
	#: Height of the foot of a cheek.
	foot: float = 0.52
	#: Half the length of a cheek at its top.
	head_reach: float = 0.55
	#: Half the length of a cheek at its foot.
	foot_reach: float = 0.27
	#: Corner radius at the top of a cheek.
	head_corner: float = 0.14
	#: Corner radius at the foot of a cheek.
	foot_corner: float = 0.25
	#: Radius of the edges.
	edge: float = 0.04
	#: Radius of the head of the axle.
	pin_radius: float = 0.17


#: The forks of the castors.
CASTOR = CastorDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""What the jack lifts, printed on the near plate."""

	#: The words.
	text: str = "2 t"
	#: Cap height.
	cap_height: float = 0.9
	#: Position of their middle as (X, Z).
	middle: tuple[float, float] = (1.0, 1.8)


#: The rating.
RATING = RatingDimensions()

#: Camera setups of the trolley jack, by shot name.
TROLLEY_JACK_SHOTS = MappingProxyType(
	{
		# From the front left and a little above, so that the handle rises to the right.
		"hero": Shot(
			rig="large",
			azimuth_deg=32.0,
			elevation_deg=20.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 990),
			# The rounded front ends of the plates would be as light as the light pane they stand on.
			panel_gains=(("left-lift", 0.75),),
		),
	}
)
