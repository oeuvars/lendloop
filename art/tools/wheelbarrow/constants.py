"""Dimensions and camera shots of the wheelbarrow.

Units are cm of the model, which is about 22 cm long and suits the lights of the studio.
It stands for a real barrow 7.6 times its size, at which the tray holds its 85 litres up to
the top mark of the scale. X runs along the barrow with the wheel at -X and the grips at
+X, Y across it with the near side at -Y, and Z up. The floor is Z zero.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from fittings.types import WheelSpec
from materials.types import Finish
from shared_types import Fit, Shot

#: The two sides of the barrow by name, as the sign of their Y.
SIDES = MappingProxyType({"near": -1.0, "far": 1.0})

#: The wheel in front, which holds air.
BARROW_WHEEL = WheelSpec(
	name="wheel",
	middle=(-7.4, 0.0, 2.85),
	axle=(0.0, -1.0, 0.0),
	radius=2.85,
	width=1.35,
	disc_radius=1.75,
	roundness=0.8,
	disc_finish=Finish.OFF_WHITE_PLASTIC,
	grooves=3,
	blocks=28,
	holes=5,
	hole_radius=0.24,
	valve=True,
)


@dataclass(frozen=True)
class TrayDimensions:
	"""The pressed tray. Lengths toward the front, the back and the sides are measured from the origin."""

	#: Thickness of the sheet.
	thickness: float = 0.12
	#: Reach of the floor toward the front, to where the lines of floor and wall would meet.
	floor_front: float = 2.4
	#: Reach of the floor toward the back.
	floor_back: float = 4.4
	#: Reach of the floor to each side.
	floor_flank: float = 3.2
	#: Height of the underside of the floor.
	floor_level: float = 3.4
	#: Corner radius of the floor in plan.
	floor_corner: float = 1.2
	#: Reach of the rim toward the front, over the wheel.
	rim_front: float = 6.2
	#: Reach of the rim toward the back.
	rim_back: float = 5.6
	#: Reach of the rim to each side.
	rim_flank: float = 4.3
	#: Height of the middle of the rolled edge, where the walls end.
	rim_level: float = 7.1
	#: Corner radius of the rim in plan.
	rim_corner: float = 1.6
	#: Radius of the rolled edge.
	rim_radius: float = 0.2
	#: Radius of the bend from the floor into the walls, on the outside.
	bend: float = 0.75
	#: How far the middle of each wall stands out of the straight line, so that light rolls along it.
	swell: float = 0.2
	#: Rings of the mesh across the bend at the foot of the walls.
	bend_rings: int = 16
	#: Rings of the mesh up the walls.
	wall_rings: int = 28
	#: Longest step of the line of the rolled edge.
	rim_spacing: float = 0.12


#: The tray.
TRAY = TrayDimensions()

#: The reach of each wall of the tray at the floor and at the rim, by the name of the wall.
WALLS = MappingProxyType(
	{
		"front": (TRAY.floor_front, TRAY.rim_front),
		"back": (TRAY.floor_back, TRAY.rim_back),
		"flank": (TRAY.floor_flank, TRAY.rim_flank),
	}
)


@dataclass(frozen=True)
class FrameDimensions:
	"""The two tubes of the frame, given for the far side as (x, y, z) of each corner."""

	#: Radius of a tube.
	radius: float = 0.23
	#: Radius of the bends.
	bend: float = 1.2
	#: End inside the grip.
	grip_end: tuple[float, float, float] = (11.2, 3.6, 5.9)
	#: Bend behind the tray, from which the tube rises to the hand.
	knee: tuple[float, float, float] = (5.2, 2.6, 3.17)
	#: Bend under the front of the tray, from which the tube runs in to the wheel.
	shoulder: tuple[float, float, float] = (-2.2, 2.25, 3.17)
	#: Bend beside the wheel, after which the tube runs straight into the plate of the axle.
	fork: tuple[float, float, float] = (-6.2, 1.15, 2.85)
	#: End inside the plate of the axle.
	end: tuple[float, float, float] = (-7.3, 1.15, 2.85)
	#: Radius to which the tube is pressed together at the plate.
	crimp_radius: float = 0.1
	#: Distances before the end at which the tube starts and ends to narrow.
	crimp: tuple[float, float] = (0.95, 0.5)
	#: Longest step along a tube.
	spacing: float = 0.1


#: The frame.
FRAME = FrameDimensions()


@dataclass(frozen=True)
class LegDimensions:
	"""One bent tube on each side that stands on the floor, its sleeve and the tube that joins the two."""

	#: Radius of a leg.
	radius: float = 0.2
	#: Where the front strut leaves the frame.
	front_x: float = 3.0
	#: Where the rear strut meets the frame again, behind the tray.
	back_x: float = 6.8
	#: Corner at the front end of the run on the floor.
	floor_front: float = 3.9
	#: Corner at the rear end of the run on the floor.
	floor_back: float = 6.0
	#: Distance of the run on the floor from the middle of the barrow.
	floor_flank: float = 3.0
	#: Radius of the bends.
	bend: float = 0.6
	#: Radius of the black sleeve, on which the leg stands.
	sleeve_radius: float = 0.28
	#: Where the sleeve starts and ends along X.
	sleeve_span: tuple[float, float] = (4.36, 5.54)
	#: Radius of the edges of the sleeve.
	sleeve_edge: float = 0.09
	#: Height of the joining tube as a share of the rear strut.
	cross_share: float = 0.45
	#: Radius of the joining tube.
	cross_radius: float = 0.16


#: The legs.
LEG = LegDimensions()


@dataclass(frozen=True)
class GripDimensions:
	"""The black grip on the end of each tube."""

	#: Radius of a grip.
	radius: float = 0.36
	#: Length of a grip.
	length: float = 2.4
	#: How far a grip reaches past the end of its tube.
	beyond: float = 0.25
	#: Number of grooves round a grip.
	grooves: int = 3


#: The grips.
GRIP = GripDimensions()


@dataclass(frozen=True)
class StayDimensions:
	"""The two slim tubes from the frame up to the front wall, each with a round pad on the wall."""

	#: Radius of a stay.
	radius: float = 0.14
	#: Position along X where a stay leaves the frame.
	frame_x: float = -4.4
	#: Height of the pad on the front wall.
	level: float = 5.9
	#: Distance of a pad from the middle of the barrow.
	flank: float = 1.85
	#: Radius of a pad.
	pad_radius: float = 0.32
	#: How far a pad stands off the wall.
	pad_height: float = 0.12
	#: Radius of the edge of a pad.
	pad_edge: float = 0.05
	#: How far a pad is sunk into the wall.
	pad_sink: float = 0.03


#: The stays.
STAY = StayDimensions()


@dataclass(frozen=True)
class AxleDimensions:
	"""The axle, the spacer and the steel plate on each side of the wheel, and the nut on the far side.

	Spans and distances run along the axle from the middle of the wheel.
	"""

	#: Radius of the axle, which shows in the seams beside the spacers.
	radius: float = 0.16
	#: Where a spacer starts and ends. It starts just off the cap of the hub.
	spacer_span: tuple[float, float] = (0.69, 1.0)
	#: Radius of a spacer.
	spacer_radius: float = 0.27
	#: Radius of the edges of a spacer.
	spacer_edge: float = 0.04
	#: Where a plate starts and ends.
	plate_span: tuple[float, float] = (1.03, 1.27)
	#: Length of a plate along X and its height.
	plate_size: tuple[float, float] = (1.3, 0.9)
	#: How far the middle of a plate lies behind the axle, so that the frame tube ends inside it.
	plate_back: float = 0.15
	#: Corner radius of a plate seen from the side.
	plate_corner: float = 0.4
	#: Radius of the edges of a plate.
	plate_edge: float = 0.05
	#: Radius of the nut on the far side.
	nut_radius: float = 0.27
	#: Height of the nut over its plate.
	nut_height: float = 0.18
	#: Radius of the edge of the nut.
	nut_edge: float = 0.08


#: The axle.
AXLE = AxleDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The orange quick release of the axle: a collar and a knob with a wavy rim and a dished face.

	Positions run along the axle from the face of the near plate.
	"""

	#: Radius of the collar against the plate.
	collar_radius: float = 0.4
	#: Length of the collar.
	collar_length: float = 0.13
	#: Radius of the edge of the collar.
	collar_edge: float = 0.03
	#: Radius of the knob.
	radius: float = 0.62
	#: Length of the collar and the knob together.
	length: float = 0.55
	#: Radius of both edges of the knob.
	edge: float = 0.09
	#: Radius of the dish in the face.
	dish_radius: float = 0.34
	#: Depth of the dish.
	dish_depth: float = 0.07
	#: Radius of the edges of the dish.
	dish_edge: float = 0.03
	#: How far the collar is sunk into the plate.
	sink: float = 0.02


#: The knob.
KNOB = KnobDimensions()


@dataclass(frozen=True)
class FixingDimensions:
	"""The steel button heads of the bolts that hold the pads of the stays to the front wall."""

	#: Radius of a head.
	radius: float = 0.23


#: The fixings.
FIXING = FixingDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""What the tray holds, printed low on the outside of the near wall."""

	#: The words.
	text: str = "85 l"
	#: Cap height.
	cap_height: float = 0.8
	#: Position of their middle along X.
	x: float = 1.6
	#: Height of the middle of the capitals.
	level: float = 4.7


#: The rating.
RATING = RatingDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The marks of litres inside the far wall. Each stands where the tray holds that much."""

	#: Litres that get a long mark and their number. The last is the full tray.
	litres: tuple[int, ...] = (20, 40, 60, 85)
	#: Litres that get a short mark.
	between: tuple[int, ...] = (10, 30, 50, 70)
	#: How far under the middle of the rolled edge the full tray stands.
	below_rim: float = 0.5
	#: Where the marks start along X.
	x: float = 0.1
	#: Length of a long mark.
	mark: float = 1.2
	#: Length of a short mark.
	short_mark: float = 0.65
	#: Height of a mark.
	mark_height: float = 0.11
	#: Gap between a long mark and its number.
	number_gap: float = 0.25
	#: Cap height of a number.
	cap_height: float = 0.44
	#: Halvings that find the height of a mark.
	halvings: int = 30
	#: Level slices that the inside of the tray is summed in.
	slices: int = 200


#: The scale.
SCALE = ScaleDimensions()


@dataclass(frozen=True)
class PrintDimensions:
	"""How print is laid on the curved walls."""

	#: Longest step up a wall of a printed sheet, so that it follows the swell and the bend.
	step: float = 0.06


#: Laying of print.
PRINT = PrintDimensions()


#: Camera setups of the wheelbarrow, by shot name.
WHEELBARROW_SHOTS = MappingProxyType(
	{
		# From the front left and a little above, so that one looks into the tray.
		"hero": Shot(
			rig="large",
			azimuth_deg=35.0,
			elevation_deg=23.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 880),
			# The rim at the front of the tray would be as light as the light pane it stands on.
			panel_gains=(("left-lift", 0.8),),
		),
	}
)
