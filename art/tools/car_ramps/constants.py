"""Dimensions and camera shots of the pair of car ramps.

Units are cm of the model, whose ramps are 13 cm long and suit the lights of the studio as a
pair. They are about one seventh of real 2 tonne ramps. X runs up a ramp with the low end at
-X, Y across it with the near side at -Y, and Z up. The floor is Z zero. The measures of one
ramp count X from its low end and Y from its middle.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot

#: Where the low end and the middle of each ramp stand, as (X, Y). The far one is set further up.
PLACES = MappingProxyType({"near": (-7.5, -2.9), "far": (-5.5, 2.9)})

#: The two sides of a ramp by name, as the sign of their Y.
SIDES = MappingProxyType({"near": -1.0, "far": 1.0})


@dataclass(frozen=True)
class RampDimensions:
	"""The shape of a ramp as one sees it from the side."""

	#: Length of a ramp.
	length: float = 13.0
	#: Distance from the low end to where the level part begins, on the lines of the two parts.
	climb: float = 8.6
	#: Height of the deck at the low end.
	low: float = 0.35
	#: Height of the level part of the deck.
	high: float = 3.35
	#: Radius of the bend at the top.
	bend: float = 3.0
	#: Distance from the middle of a ramp to the inner face of a side plate.
	inner: float = 1.95
	#: Thickness of a side plate.
	wall: float = 0.25
	#: How far the nose and the stop stand out beyond the plates on each side.
	overhang: float = 0.09


#: The ramps.
RAMP = RampDimensions()


@dataclass(frozen=True)
class PlateDimensions:
	"""The pressed side plates, each on a black rubber strip."""

	#: Height of the strip, on which the plate stands.
	sill: float = 0.15
	#: How far the upper edge stands above the deck.
	proud: float = 0.13
	#: Radius of the edges of a plate.
	edge: float = 0.06
	#: Corner radius at the low tip.
	tip: float = 0.13
	#: Corner radius at the foot of the top end.
	foot: float = 0.25
	#: Corner radius at the head of the top end.
	head: float = 0.35
	#: Distance under which a point of the mesh lies on the inner face.
	flush: float = 0.0001
	#: Radius of the edges of the strip.
	strip_edge: float = 0.04


#: The side plates.
PLATE = PlateDimensions()


@dataclass(frozen=True)
class HoleDimensions:
	"""The row of pressed holes in a side plate, which grow with the ramp."""

	#: Radius of each hole, from the low end up.
	radii: tuple[float, ...] = (0.25, 0.35, 0.45, 0.55, 0.65, 0.75)
	#: Position of the middle of the first hole.
	first: float = 2.3
	#: Plate left between two holes.
	gap: float = 0.7
	#: Depth of a hole.
	depth: float = 0.45
	#: Radius of the pressed lip.
	lip: float = 0.07
	#: Thickness of the black floor of a hole, above the plate under it.
	floor: float = 0.012
	#: How far the black floor stays off the wall of its hole.
	clearance: float = 0.002
	#: Segments round a hole.
	segments: int = 96


#: The holes.
HOLES = HoleDimensions()


@dataclass(frozen=True)
class DeckDimensions:
	"""The perforated sheet of satin steel between the plates."""

	#: How far the sheet is let into each plate.
	seat: float = 0.04
	#: How far its middle stands above its edges.
	crown: float = 0.06
	#: Points across the edges of the panels, where they meet the bend.
	columns: int = 24
	#: Steps of the bend.
	bend_steps: int = 16
	#: Radius of a grip hole.
	radius: float = 0.3
	#: Width of the chamfer of a grip hole.
	chamfer: float = 0.03
	#: Depth of a grip hole.
	depth: float = 0.14
	#: Height of the raised lip round a hole.
	lip: float = 0.08
	#: Width of the raised lip.
	lip_width: float = 0.14
	#: Radius of the two edges of the top of the lip.
	lip_edge: float = 0.035
	#: Distance between holes across the deck.
	across: float = 1.2
	#: Distance between rows of holes.
	along: float = 1.05
	#: Position of the first row, along the slope from the low end.
	first: float = 1.55
	#: Number of rows on the slope.
	slope_rows: int = 7
	#: Position of the first row of the level part, from where its flat begins.
	level_first: float = 0.72
	#: Number of rows on the level part.
	level_rows: int = 2


#: The deck.
DECK = DeckDimensions()


@dataclass(frozen=True)
class NoseDimensions:
	"""The black rubber nose across the low end. Positions count from the low end."""

	#: Where it starts and ends along X.
	span: tuple[float, float] = (-0.45, 0.55)
	#: Height of its front edge.
	lip: float = 0.32
	#: Height of its back edge, which covers the end of the deck.
	heel: float = 0.86
	#: Corner radius.
	corner: float = 0.09
	#: Radius of the edges of its two ends.
	edge: float = 0.07


#: The nose.
NOSE = NoseDimensions()


@dataclass(frozen=True)
class StopDimensions:
	"""The black block at the top end that the wheel runs against.

	It is a grooved middle between two plain cheeks, so that the grooves end inside the block
	and each end of it shows one clean hollow line.
	"""

	#: Position of its face at the foot and at the head.
	face: tuple[float, float] = (11.95, 12.05)
	#: Position of its back.
	back: float = 13.05
	#: Height of its underside and of its top.
	span: tuple[float, float] = (3.33, 4.35)
	#: How far the middle of the face is hollowed.
	hollow: float = 0.22
	#: Width of a cheek.
	cheek: float = 0.45
	#: How far the middle reaches into a cheek.
	tuck: float = 0.08
	#: How far the middle lies under the surface of the cheeks, so that no two faces share a plane.
	inset: float = 0.015
	#: Points along the hollow face of a cheek.
	cheek_points: int = 8
	#: Radius of the edges of a cheek.
	cheek_edge: float = 0.05
	#: Points along each piece of the face of the middle, few enough to leave room for the fillets beside them.
	points: int = 3
	#: Where the two grooves lie, as shares of the height of the face.
	grooves: tuple[float, float] = (0.34, 0.68)
	#: Height of a groove, as a share of the height of the face.
	groove: float = 0.15
	#: Depth of a groove.
	groove_depth: float = 0.1
	#: Corner radius of the grooves and of the foot of the face.
	groove_corner: float = 0.065
	#: Corner radius of the back and the head of the block.
	corner: float = 0.13
	#: Radius of the edges of the middle, whose ends are buried.
	edge: float = 0.035


#: The stop.
STOP = StopDimensions()


@dataclass(frozen=True)
class TubeDimensions:
	"""The steel tubes that hold the plates apart, with a button head on each end."""

	#: Radius of a tube.
	radius: float = 0.22
	#: Positions of the tubes as (X, Z), under the holes and between two of them.
	places: tuple[tuple[float, float], ...] = ((4.35, 0.5), (9.7, 0.55))
	#: Radius of a head.
	head_radius: float = 0.27


#: The cross tubes.
TUBES = TubeDimensions()


@dataclass(frozen=True)
class CatchDimensions:
	"""The catch that clips the pair together, on the outside of a near plate near its top end."""

	#: Middle of the catch as (X, Z).
	middle: tuple[float, float] = (12.3, 1.85)
	#: Length and height of the black plate under the lever.
	base: tuple[float, float] = (1.05, 2.05)
	#: Corner radius of the black plate.
	base_corner: float = 0.2
	#: How far the black plate stands out of the side plate.
	base_rise: float = 0.09
	#: Width and height of the lever.
	lever: tuple[float, float] = (0.8, 1.7)
	#: Corner radius of the lever.
	lever_corner: float = 0.34
	#: How far the lever stands out of the black plate.
	lever_rise: float = 0.2
	#: Radius of the edges of plate and lever.
	edge: float = 0.05
	#: How far plate and lever are sunk into what they stand on.
	root: float = 0.02
	#: Number of grip lines on the lever.
	lines: int = 3
	#: Position of the lowest line above the middle.
	line_start: float = 0.1
	#: Distance between lines.
	line_pitch: float = 0.23
	#: Width and height of a line.
	line: tuple[float, float] = (0.52, 0.09)
	#: Depth of a line.
	line_depth: float = 0.05
	#: Radius of the lip of a line.
	line_lip: float = 0.02
	#: Position of the pivot of the lever below the middle.
	pivot_drop: float = 0.5
	#: Radius of the head of the pivot.
	pivot_radius: float = 0.18
	#: Radius of the stud that the lever of the other ramp closes on.
	stud_radius: float = 0.2
	#: How far the stud stands out of the side plate.
	stud_rise: float = 0.4
	#: Radius of the collar of the stud.
	collar_radius: float = 0.34
	#: Height of the collar of the stud.
	collar_rise: float = 0.09


#: The catch and its stud.
CATCH = CatchDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""What the pair carries, printed on the near ramp under the level part of its deck."""

	#: The words.
	text: str = "max 2 t"
	#: Cap height.
	cap_height: float = 0.5
	#: Position of their middle as (X, Z).
	middle: tuple[float, float] = (10.2, 3.02)


#: The rating.
RATING = RatingDimensions()

#: Camera setups of the car ramps, by shot name.
CAR_RAMPS_SHOTS = MappingProxyType(
	{
		# From the front left and above, so that one sees the dots of both decks and a row of holes.
		"hero": Shot(
			rig="large",
			azimuth_deg=35.0,
			elevation_deg=20.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1040),
			panel_gains=(("overhead", 3.5), ("left-edge", 0.05)),
		),
	}
)
