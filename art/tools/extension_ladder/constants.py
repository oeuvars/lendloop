"""Dimensions and camera shots of the two section extension ladder.

Units are cm of the model, which is built at about one nineteenth of a real ladder
so that it is about 25 cm long and suits the lights of the studio. X runs along the
ladder from the foot at X zero to the head, Y across and Z out of the climbing side,
which faces the camera. The near side is -Y. The fly section lies on the base and is
run out by three rungs.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from materials.types import Finish
from shared_types import Fit, Shot

#: The two sides of the ladder by name, as the sign of their Y.
SIDES = MappingProxyType({"near": -1.0, "far": 1.0})


@dataclass(frozen=True)
class StileDimensions:
	"""The box section that all four stiles share."""

	#: Size along Z, which is the broad face that looks sideways.
	depth: float = 1.0
	#: Size across the ladder.
	thickness: float = 0.5
	#: Corner radius of the section.
	corner: float = 0.17
	#: How far the middle of each broad face stands out, so that light rolls across it in a line and a band.
	crown: float = 0.08
	#: Longest step along the outline of the section, fine enough to carry the crown.
	spacing: float = 0.05
	#: Radius of the edges at both ends, which are hidden.
	end_edge: float = 0.02


#: The stiles.
STILE = StileDimensions()


@dataclass(frozen=True)
class SectionDimensions:
	"""One of the two sections: where it lies and what it is made of."""

	#: First word of the names of its parts.
	name: str
	#: Position of its foot along X.
	start: float
	#: Height of the middle of its stiles and rungs.
	level: float
	#: Width over both stiles.
	width: float
	#: Finish of its stiles.
	finish: Finish
	#: Length from foot to head.
	length: float = 18.0
	#: Number of rungs.
	rungs: int = 8
	#: Distance from one rung to the next.
	pitch: float = 2.2
	#: Distance of the first rung from the foot.
	first_rung: float = 1.3

	def rung(self, number: int) -> float:
		"""Position along X of the rung of that number, counted from 1 at the foot."""
		return self.start + self.first_rung + (number - 1) * self.pitch

	@property
	def head(self) -> float:
		"""Position of the head end along X."""
		return self.start + self.length

	@property
	def middle_y(self) -> float:
		"""Distance of the middle of each stile from the middle of the ladder."""
		return (self.width - STILE.thickness) / 2

	@property
	def inner_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks inward."""
		return self.middle_y - STILE.thickness / 2 - STILE.crown

	@property
	def outer_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks outward."""
		return self.middle_y + STILE.thickness / 2 + STILE.crown


#: The wider section, which stands on the ground.
BASE = SectionDimensions(name="base", start=0.0, level=0.0, width=5.0, finish=Finish.SATIN_ALUMINIUM)

#: The narrower section on top of it, moved up by three rungs, so that its rungs stand exactly over rungs of the base.
FLY = SectionDimensions(name="fly", start=6.6, level=1.1, width=3.8, finish=Finish.OFF_WHITE_PLASTIC)

#: Both sections from the lower to the upper.
SECTIONS = (BASE, FLY)


@dataclass(frozen=True)
class RungDimensions:
	"""The grooved aluminium rungs of both sections and the black collar at each of their ends."""

	#: Size along the ladder and out of the climbing side.
	size: tuple[float, float] = (0.62, 0.56)
	#: Radius of the long edges.
	ease: float = 0.12
	#: Corner radius in plan, at the hidden ends.
	corner: float = 0.13
	#: How far a rung reaches into its stile.
	sink: float = 0.1
	#: Number of grooves on the climbing side.
	grooves: int = 3
	#: Distance between grooves.
	groove_pitch: float = 0.15
	#: Width of a groove.
	groove_width: float = 0.06
	#: Depth of a groove.
	groove_depth: float = 0.045
	#: Radius of the lip of a groove.
	groove_lip: float = 0.012
	#: How far a collar is larger than the rung on every side.
	collar_lap: float = 0.06
	#: How far a collar reaches in from its stile.
	collar_length: float = 0.2
	#: Radius of the edges of a collar.
	collar_edge: float = 0.045


#: The rungs.
RUNG = RungDimensions()


@dataclass(frozen=True)
class BootDimensions:
	"""The black shoe on each base stile: the section of the stile grown, down to a grooved sole, on a steel pin.

	The sole lies on the ground, which meets a ladder in use at an angle.
	"""

	#: How far the shoe is larger than the stile on every side.
	lap: float = 0.12
	#: The same at the sole, where the shoe flares.
	sole_lap: float = 0.2
	#: Where the sole crosses the line of the stile, along X.
	sole_x: float = -0.38
	#: Thickness of the sole, along X.
	sole: float = 0.28
	#: Width along X of the groove that sets off the sole.
	groove: float = 0.09
	#: How far that groove reaches in.
	groove_depth: float = 0.07
	#: Where the flare has run out, along X.
	waist: float = 0.46
	#: Where the shoe ends on the stile, along X.
	top: float = 1.0
	#: Radius of the edge round the sole.
	sole_edge: float = 0.1
	#: Radius of the edge round the top.
	top_edge: float = 0.12
	#: Radius of the edges on both sides of the groove.
	groove_edge: float = 0.022
	#: Radius of the hidden edges of the floor of the groove.
	floor_edge: float = 0.005
	#: Angle of the ground to the foot of the ladder, which leans at 70 degrees in use (degrees).
	ground_tilt_deg: float = 20.0
	#: Number of grooves in the sole.
	treads: int = 4
	#: Distance between them.
	tread_pitch: float = 0.3
	#: Width of one, and its length across the ladder.
	tread: tuple[float, float] = (0.1, 0.55)
	#: Depth of one.
	tread_depth: float = 0.07
	#: Radius of its lip.
	tread_lip: float = 0.02
	#: Position of the pin along X.
	pin_x: float = 0.62
	#: Radius of the pin.
	pin_radius: float = 0.2
	#: How far the head of the pin stands out of the shoe.
	pin_head: float = 0.07
	#: Radius of the edge of the head.
	pin_edge: float = 0.05


#: The boots.
BOOT = BootDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The black end cap on the head of each fly stile."""

	#: How far the cap is larger than the stile on every side.
	lap: float = 0.08
	#: Length of stile inside the cap.
	cover: float = 0.6
	#: How far the cap reaches beyond the stile.
	beyond: float = 0.16
	#: Radius of the hidden edge and of the free edge.
	edges: tuple[float, float] = (0.02, 0.14)


#: The caps.
CAP = CapDimensions()


@dataclass(frozen=True)
class GuideDimensions:
	"""The black clamps that hold the sections together, each one rounded shape round a stile of both."""

	#: Thickness of the wall round the stiles.
	wall: float = 0.09
	#: Corner radius seen along the ladder.
	corner: float = 0.26
	#: Radius of the edges of both ends.
	edge: float = 0.1
	#: Where the clamps at the head of the base begin and end along X. The lower edge reads the scale.
	head_span: tuple[float, float] = (17.48, 18.06)
	#: Where the clamps at the foot of the fly begin and end along X.
	foot_span: tuple[float, float] = (6.5, 7.06)


#: The guide clamps.
GUIDE = GuideDimensions()


@dataclass(frozen=True)
class CatchDimensions:
	"""The catch under the lowest rung of the fly: two steel hooks on a rod with an orange grip."""

	#: Distance of the rod before the lowest rung of the fly.
	rod_behind: float = 0.8
	#: Height of the axis of the rod.
	rod_level: float = 0.66
	#: Radius of the rod.
	rod_radius: float = 0.13
	#: How far the rod reaches into each fly stile.
	rod_sink: float = 0.1
	#: Distance of each hook from the middle of the ladder.
	hook_y: float = 1.14
	#: Thickness of a hook.
	hook_thickness: float = 0.16
	#: How far the eye of a hook reaches before the rod, below it and above it.
	eye: tuple[float, float, float] = (0.22, 0.24, 0.2)
	#: Distance from the rod to the shoulder where the eye turns into the arm.
	shoulder: float = 0.24
	#: Gap between a hook and the rung it sits on.
	clearance: float = 0.025
	#: Height of the arm of a hook.
	arm: float = 0.17
	#: Width of the nose that drops behind the rung.
	nose: float = 0.16
	#: How far the nose drops below the top of the rung.
	drop: float = 0.26
	#: Corner radius of a hook.
	corner: float = 0.06
	#: Radius of the edges of a hook.
	edge: float = 0.025
	#: Size of the grip along the ladder and across it.
	grip: tuple[float, float] = (0.96, 1.7)
	#: How far the middle of the grip lies toward the far side, so that the near stile of the fly hides none of it.
	grip_shift: float = 0.2
	#: Height of the foot and the face of the grip.
	grip_span: tuple[float, float] = (0.4, 1.13)
	#: Corner radius of the grip in plan.
	grip_corner: float = 0.27
	#: Radius of the edge of the face of the grip.
	grip_edge: float = 0.12
	#: Number of grip lines.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.42
	#: Length and width of a grip line.
	grip_line: tuple[float, float] = (0.62, 0.11)
	#: Depth of a grip line.
	grip_depth: float = 0.08


#: The catch.
CATCH = CatchDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The scale in metres on the near fly stile, read at the bracket at the head of the base."""

	#: Length of the ladder when closed (metres).
	closed: float = 3.4
	#: Length of the model that stands for one metre.
	metre: float = 5.3
	#: Lengths in metres that have a long mark and a number, each with its text.
	numbers: tuple[tuple[float, str], ...] = ((4.0, "4"), (5.0, "5"), (6.0, "6 m"))
	#: The shortest and the longest length that has a mark.
	ends: tuple[float, float] = (3.5, 6.0)
	#: Step between marks (metres).
	step: float = 0.1
	#: Width of a mark at a whole metre and of one between.
	widths: tuple[float, float] = (0.07, 0.05)
	#: Lower and upper end of a mark at a whole metre from the middle of the face.
	long: tuple[float, float] = (-0.42, -0.15)
	#: Lower and upper end of a mark between from the middle of the face.
	short: tuple[float, float] = (-0.42, -0.23)
	#: Cap height of a number.
	cap_height: float = 0.5
	#: Height of the middle of a number, which stands over its mark, from the middle of the face.
	number_level: float = 0.2
	#: Part of the outline of the section that the print is laid on: where its normal leans out at least this far.
	face: float = 0.5


#: The scale.
SCALE = ScaleDimensions()


@dataclass(frozen=True)
class ScrewDimensions:
	"""The button head screws that hold the rungs of the base."""

	#: Radius of a head.
	radius: float = 0.2


#: The screws.
SCREW = ScrewDimensions()

#: Camera setups of the extension ladder, by shot name.
EXTENSION_LADDER_SHOTS = MappingProxyType(
	{
		# The ladder climbs to the upper right, with the foot nearer than the head.
		"hero": Shot(
			azimuth_deg=30.0,
			elevation_deg=40.0,
			roll_deg=-10.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1076),
			rig="large",
			# The tops and the grip face the key squarely and would be lighter than the family's.
			panel_gains=(("key", 0.88),),
		),
	}
)
