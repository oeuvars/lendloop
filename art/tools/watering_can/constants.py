"""Dimensions and camera shots of the watering can.

Units are cm of the model, whose can is 20 cm from rose to handle and suits the lights of the
studio. It is about one third of a real 10 litre can. X runs along the can with the spout toward
-X, Y across it with the near side at -Y, and Z up. The floor is Z zero.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class ShellDimensions:
	"""The body, an oval in plan whose sides swell a little."""

	#: Half the length along X and half the width along Y at the foot.
	foot: tuple[float, float] = (4.5, 3.7)
	#: The same at the top.
	top: tuple[float, float] = (4.1, 3.4)
	#: How far the sides swell beyond the straight line from foot to top.
	swell: float = 0.22
	#: Power of the superellipse in plan, 2 for a plain ellipse.
	squareness: float = 2.4
	#: Height of the top edge.
	height: float = 8.6


#: The body.
SHELL = ShellDimensions()


@dataclass(frozen=True)
class BodyDimensions:
	"""How the body is closed, opened and set off from its base."""

	#: Radius of the foot edge.
	foot_edge: float = 0.35
	#: Height at which the base ring ends.
	seam_low: float = 0.47
	#: Height at which the wall begins.
	seam_high: float = 0.54
	#: How far the black core of the seam lies inside the wall.
	seam_setback: float = 0.07
	#: Radius of the shoulder where the wall turns into the lid.
	shoulder: float = 0.4
	#: Rise of the lid where it is widest.
	crown: float = 0.4
	#: Middle of the opening as (X, Y).
	opening: tuple[float, float] = (-2.2, 0.0)
	#: Half the length and width of the opening.
	opening_half: tuple[float, float] = (1.35, 2.45)
	#: Power of the superellipse of the opening.
	opening_squareness: float = 2.6
	#: Radius of the eased lip round the opening.
	lip: float = 0.13
	#: Thickness of the wall.
	wall: float = 0.2
	#: Height of the floor inside.
	floor: float = 0.6
	#: Points round the body.
	around: int = 256
	#: Faces up the wall.
	rows: int = 56
	#: Faces across a rounded edge.
	edge_rows: int = 10
	#: Faces across the lid.
	lid_rows: int = 36


#: The body as built.
BODY = BodyDimensions()


@dataclass(frozen=True)
class SpoutDimensions:
	"""The long taper from the lower front of the body to the rose."""

	#: Point of its axis inside the body.
	start: tuple[float, float, float] = (-3.6, 0.0, 1.6)
	#: End of its axis.
	end: tuple[float, float, float] = (-14.1, 0.0, 11.0)
	#: Distance along the axis at which it leaves the body.
	root: float = 1.2
	#: Radius where it leaves the body.
	thick: float = 1.05
	#: Radius at the end.
	thin: float = 0.47
	#: How much wider than the spout its collar at the body is.
	collar_step: float = 0.27
	#: Length of that collar.
	collar_length: float = 0.5
	#: Radius of its edge.
	collar_edge: float = 0.12
	#: Height of the dark seam between collar and body.
	collar_seam: float = 0.1
	#: How far that seam lies inside the collar.
	collar_setback: float = 0.06
	#: Radius at which the end face of the collar runs into the spout, inside it all round.
	collar_bore: float = 0.75
	#: Points round the collar.
	collar_around: int = 128


#: The spout.
SPOUT = SpoutDimensions()


@dataclass(frozen=True)
class StayDimensions:
	"""The slim steel rod and band that hold the spout from the body."""

	#: Height at which it runs, level.
	height: float = 7.6
	#: Radius.
	radius: float = 0.17
	#: Length of the steel band that holds it to the spout.
	band: float = 0.28
	#: Thickness of that band.
	band_wall: float = 0.09
	#: Radius of the button head on the body.
	rivet: float = 0.34


#: The stay.
STAY = StayDimensions()


@dataclass(frozen=True)
class RoseDimensions:
	"""The collar that locks the rose, the cone and the face with its holes. Places are along the spout axis,
	counted from its end."""

	#: Radius of the orange collar.
	collar: float = 0.88
	#: Where the collar starts and ends.
	collar_span: tuple[float, float] = (-0.55, 0.55)
	#: Radius of its edges.
	collar_edge: float = 0.14
	#: Number of grip grooves round it.
	grooves: int = 4
	#: Width of a groove.
	groove: float = 0.09
	#: Depth of a groove.
	groove_depth: float = 0.08
	#: Distance from one groove to the next.
	groove_pitch: float = 0.2
	#: Radius of the neck of the cone.
	neck: float = 0.66
	#: Where the cone starts and reaches its full radius.
	cone: tuple[float, float] = (0.45, 1.85)
	#: Radius of the rose.
	radius: float = 1.95
	#: Where the rim ends.
	front: float = 2.3
	#: Radius of the edge of the rim.
	rim_edge: float = 0.12
	#: Radius of the plate with the holes.
	plate: float = 1.62
	#: How far the rim stands proud of the plate.
	rim_proud: float = 0.07
	#: Rise of the dome of the plate.
	dome: float = 0.16
	#: Points round the plate.
	segments: int = 128
	#: Depth behind the front of the rim at which the rim is closed, below the floors of the holes.
	seat: float = 0.38


#: The rose.
ROSE = RoseDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""The black tube from the front of the top over the can and down the back."""

	#: Corners of its line as (X, Z, bend radius).
	corners: tuple[tuple[float, float, float], ...] = (
		(0.5, 8.7, 0.0),
		(1.3, 12.3, 2.6),
		(6.4, 11.9, 3.1),
		(6.6, 3.2, 2.2),
		(4.1, 2.2, 0.0),
	)
	#: Radius of the tube.
	radius: float = 0.42
	#: Distance between the stations of the sweep.
	spacing: float = 0.1
	#: Radius of the pad at each end.
	pad: float = 0.9
	#: Height of a pad.
	pad_height: float = 0.2
	#: Radius of its edge.
	pad_edge: float = 0.09
	#: Distance of a button head from the middle of a pad, across the can. The whole head lies on the flat of the
	#: pad, clear of its rounded edge, which would make it glint.
	rivet_reach: float = 0.61
	#: Radius of a button head, small enough to clear both the tube and that edge.
	rivet: float = 0.15
	#: Where the lower pad sits on the back of the body, as a height.
	low: float = 2.35


#: The handle.
HANDLE = HandleDimensions()

@dataclass(frozen=True)
class HoleDimensions:
	"""The holes of the rose."""

	#: Radius of a hole.
	radius: float = 0.09
	#: Width of the chamfer at its rim.
	chamfer: float = 0.02
	#: Depth of its black floor below the plate.
	depth: float = 0.12
	#: Distance from one ring of holes to the next.
	pitch: float = 0.34
	#: Number of rings round the hole in the middle.
	rings: int = 4
	#: Holes that each ring has more than the one inside it.
	per_ring: int = 6


#: The holes.
HOLES = HoleDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The litres on the near side."""

	#: Volumes that are marked, the last of them with its unit.
	litres: tuple[int, ...] = (2, 4, 6, 8, 10)
	#: One litre in cubic units of the model, which is at one third of the real size.
	litre: float = 37.04
	#: Step in height by which the volume is summed.
	step: float = 0.01
	#: Position along X where the numbers start.
	number_x: float = 0.8
	#: Height of the capitals of the last mark.
	cap_height: float = 0.72
	#: Height of the capitals of the others.
	small_cap_height: float = 0.5
	#: Length and thickness of the level line before a number.
	tick: tuple[float, float] = (0.75, 0.1)
	#: Room between a line and its number.
	tick_gap: float = 0.25
	#: Width of the columns a print is cut into, so that it follows the curve of the wall.
	slice: float = 0.1


#: The scale.
SCALE = ScaleDimensions()


WATERING_CAN_SHOTS = MappingProxyType(
	{
		# From the front left and a little above, so that the spout runs its full length.
		"hero": Shot(
			rig="large",
			azimuth_deg=24.0,
			elevation_deg=18.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 960),
			panel_gains=(("left-lift", 1.4),),
			# The rim of the rose faces the left lift head on and would burn out in it.
			panel_links=(("left-lift", ("body", "spout", "rose-cone", "scale")),),
		),
	}
)
