"""Dimensions and camera shots of the five tread stepladder.

Units are cm of the model, which is built at about one seventh of a real ladder so
that it stands about 18 cm high and suits the lights of the studio. X runs across the
ladder, Y from the climbing side to the rear and Z up. The floor is Z zero. The treads
face -Y and +X is the side near the camera.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from materials.types import Finish
from shared_types import Fit, Shot

#: The two sides of the ladder by name, as the sign of their X.
SIDES = MappingProxyType({"near": 1.0, "far": -1.0})


@dataclass(frozen=True)
class LegDimensions:
	"""One leaning line in the side plane and the section of the pair of stiles on it."""

	#: Position of the line along Y where it reaches the underside of the cap.
	top_y: float
	#: Tilt from upright, positive when the line climbs toward the rear (degrees).
	tilt_deg: float
	#: Size of the box section in the side plane.
	depth: float
	#: Size of the box section across the ladder.
	thickness: float
	#: Distance of the middle of each stile from the middle of the ladder.
	middle_x: float
	#: Finish of the stiles and of the tubes between them.
	finish: Finish

	@property
	def inner_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks inward."""
		return self.middle_x - self.thickness / 2 - STILE.crown

	@property
	def outer_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks outward."""
		return self.middle_x + self.thickness / 2 + STILE.crown


#: The climbing side, which carries the treads.
FRONT_LEG = LegDimensions(
	top_y=-1.3, tilt_deg=22.0, depth=1.5, thickness=0.68, middle_x=3.95, finish=Finish.SATIN_ALUMINIUM
)

#: The rear frame that leans against it, a lighter section set a little inward and a tone darker, so that it
#: reads as the frame behind.
REAR_LEG = LegDimensions(
	top_y=1.5, tilt_deg=-18.0, depth=1.25, thickness=0.58, middle_x=3.80, finish=Finish.ANODISED_ALUMINIUM
)


@dataclass(frozen=True)
class StileDimensions:
	"""What all four stiles share."""

	#: Corner radius of the box section.
	corner: float = 0.2
	#: How far the middle of each broad face stands out, so that light rolls across it in a line and a band.
	crown: float = 0.11
	#: Radius of the edges at both ends, which are hidden.
	end_edge: float = 0.02
	#: Longest step along the outline of the section, fine enough to carry the crown.
	spacing: float = 0.05
	#: Height at which a stile ends inside its boot.
	foot: float = 0.6
	#: Height at which a stile ends inside the cap plate.
	head: float = 15.49


#: The stiles.
STILE = StileDimensions()


@dataclass(frozen=True)
class BootDimensions:
	"""The black shoe on each stile, with a level sole on the floor."""

	#: How far the boot is larger than the stile on every side.
	lap: float = 0.11
	#: Length along the stile from the floor.
	length: float = 1.45
	#: Radius of the edge round the sole.
	sole_edge: float = 0.1
	#: Radius of the edge round the top.
	top_edge: float = 0.12
	#: Height of the middle of the groove that sets off the sole.
	groove_level: float = 0.36
	#: Width of the groove.
	groove_width: float = 0.065
	#: Depth of the groove.
	groove_depth: float = 0.06
	#: Radius of the edges on both sides of the groove.
	groove_edge: float = 0.022
	#: Radius of the hidden edges of the floor of the groove.
	floor_edge: float = 0.005


#: The boots.
BOOT = BootDimensions()


@dataclass(frozen=True)
class TreadDimensions:
	"""The five level treads and the black bracket at each of their ends."""

	#: Number of treads.
	count: int = 5
	#: Height from one tread to the next.
	rise: float = 2.65
	#: Size from the nose to the back.
	depth: float = 2.65
	#: Thickness of a tread.
	thickness: float = 0.74
	#: How far a tread is set ahead of the line of the stiles, so that none shows behind them.
	forward: float = 0.3
	#: Radius of the long edges.
	ease: float = 0.23
	#: Radius of the edges at both ends, which sit in the brackets.
	end_edge: float = 0.02
	#: Thickness of a bracket, seen between tread and stile.
	bracket: float = 0.16
	#: How far a bracket is larger than the tread on every side.
	lap: float = 0.06
	#: Radius of both edges round the faces of a bracket.
	bracket_edge: float = 0.05
	#: How far a tread reaches into its bracket.
	sink: float = 0.07
	#: Radius of the head of the screw that holds each end of a tread.
	screw_radius: float = 0.24

	def top(self, number: int) -> float:
		"""Height of the top of the tread of that number, counted from 1 at the floor."""
		return number * self.rise

	def middle(self, number: int) -> float:
		"""Height of the middle of the tread of that number."""
		return self.top(number) - self.thickness / 2


#: The treads.
TREAD = TreadDimensions()


@dataclass(frozen=True)
class MatDimensions:
	"""The black ribbed mat on each tread."""

	#: Size across the ladder and from front to back.
	size: tuple[float, float] = (6.1, 1.8)
	#: Height of the face above the tread.
	proud: float = 0.055
	#: How far the mat reaches into the tread.
	sink: float = 0.03
	#: Corner radius in plan.
	corner: float = 0.16
	#: Radius of the edge of the face.
	edge: float = 0.028
	#: Radius of the edge of the hidden underside.
	foot_edge: float = 0.005
	#: Number of grooves.
	grooves: int = 6
	#: Distance between grooves.
	groove_pitch: float = 0.27
	#: Length and width of a groove.
	groove: tuple[float, float] = (5.7, 0.097)
	#: Depth of a groove.
	groove_depth: float = 0.055
	#: Radius of the lip of a groove.
	groove_lip: float = 0.018


#: The mats.
MAT = MatDimensions()


@dataclass(frozen=True)
class NumberDimensions:
	"""The number of each tread, printed upright on the near front stile."""

	#: Cap height of a number.
	cap_height: float = 0.55
	#: Height of the middle of a number above the top of its tread.
	rise: float = 0.68


#: The tread numbers.
NUMBER = NumberDimensions()


@dataclass(frozen=True)
class BraceDimensions:
	"""The aluminium tubes across the rear frame."""

	#: Radius of a tube.
	radius: float = 0.3
	#: The treads at whose middle height a tube runs.
	treads: tuple[int, ...] = (1, 3)
	#: Radius of the black collar at each end of a tube.
	collar_radius: float = 0.39
	#: How far a collar reaches in from its stile.
	collar_length: float = 0.26
	#: Radius of the free edge of a collar.
	collar_edge: float = 0.065
	#: How far a tube and its collars reach into the stiles.
	sink: float = 0.06


#: The rear braces.
BRACE = BraceDimensions()


@dataclass(frozen=True)
class PlateDimensions:
	"""The black plate under the cap, in which all four stiles end."""

	#: Size across the ladder and from front to back.
	size: tuple[float, float] = (8.95, 4.6)
	#: Height of the underside.
	bottom: float = 15.3
	#: Thickness of the plate.
	height: float = 0.36
	#: Corner radius in plan.
	corner: float = 0.65
	#: Radius of both edges.
	edge: float = 0.08
	#: Height of the shadow gap between the plate and the cap.
	gap: float = 0.055
	#: How far the neck that fills the gap stands back from the edge of the plate.
	neck_inset: float = 0.32
	#: How far the neck reaches into the plate and the cap.
	neck_sink: float = 0.01
	#: Radius of the hidden edges of the neck.
	neck_edge: float = 0.005

	@property
	def top(self) -> float:
		"""Height of the top of the plate."""
		return self.bottom + self.height


#: The cap plate.
PLATE = PlateDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The off-white cap with its part line, its grip slot, its tool holes and the rating."""

	#: Size across the ladder and from front to back.
	size: tuple[float, float] = (9.4, 5.2)
	#: Height of the shell.
	height: float = 1.6
	#: Corner radius in plan.
	corner: float = 0.8
	#: Radius of the top edge.
	top_edge: float = 0.36
	#: Radius of the crisp bottom edge.
	bottom_edge: float = 0.035
	#: Depth of the middle of the part line under the top.
	line_depth: float = 0.5
	#: Width of the part line.
	line_width: float = 0.055
	#: How far the floor of the part line stands back from the side.
	line_inset: float = 0.11
	#: Radius of the edges on both sides of the part line.
	line_edge: float = 0.02
	#: Radius of the hidden edges of the floor of the part line.
	floor_edge: float = 0.005
	#: Length and width of the grip slot, which has round ends.
	slot: tuple[float, float] = (3.85, 1.12)
	#: Radius of the lip of the slot.
	slot_lip: float = 0.065
	#: Depth of the slot and of the holes, which are black inside.
	recess_depth: float = 0.4
	#: Holes across and from front to back on each side of the slot.
	holes: tuple[int, int] = (3, 7)
	#: Radius of a tool hole.
	hole_radius: float = 0.165
	#: Distance between hole centres.
	hole_pitch: float = 0.555
	#: Radius of the lip of a hole, as on the grille of the sander.
	hole_lip: float = 0.04
	#: Distance of the middle of each group of holes from the middle of the cap.
	hole_x: float = 3.17
	#: Segments around a hole.
	hole_segments: int = 48
	#: Share of the lip radius below which the inside of the cap is black.
	dark_from: float = 0.98
	#: The load the ladder carries.
	rating: str = "max 150 kg"
	#: Cap height of the rating.
	rating_height: float = 0.42
	#: How far the rating sits above the middle of its band, which makes up for the descender.
	rating_rise: float = 0.045

	@property
	def bottom(self) -> float:
		"""Height of the underside of the cap."""
		return PLATE.top + PLATE.gap

	@property
	def top(self) -> float:
		"""Height of the flat of the top."""
		return self.bottom + self.height

	@property
	def line(self) -> float:
		"""Height of the middle of the part line."""
		return self.top - self.line_depth


#: The cap.
CAP = CapDimensions()


@dataclass(frozen=True)
class SpreaderDimensions:
	"""The two flat bars on the near side that hold the ladder open, and their pins."""

	#: Height of the middle of the bars. Their front ends lie between the number of the first tread and the screw
	#: of the second.
	level: float = 4.15
	#: Height of a bar, whose ends are half circles.
	height: float = 0.66
	#: Thickness of a bar.
	thickness: float = 0.16
	#: Radius of both edges of a bar.
	edge: float = 0.045
	#: How far the middle of a bar's face stands out, so that it is not one grey.
	crown: float = 0.04
	#: Longest step along the outline of a bar's section, fine enough to carry the crown.
	spacing: float = 0.04
	#: Radius of the edges where the straight part of a bar ends inside its round ends.
	end_edge: float = 0.005
	#: Gap between the front stile and the bar on it.
	clearance: float = 0.035
	#: Radius of a pin.
	pin_radius: float = 0.25
	#: How far the head of a pin stands out from the outer bar.
	pin_head: float = 0.1
	#: Radius of the edge of a pin head.
	pin_edge: float = 0.075
	#: How far a pin reaches into its stile.
	pin_sink: float = 0.06


#: The spreader bars and pins.
SPREADER = SpreaderDimensions()


@dataclass(frozen=True)
class LatchDimensions:
	"""The orange block that locks the near spreader at its joint."""

	#: Length along the bar and height.
	size: tuple[float, float] = (2.75, 1.25)
	#: Corner radius seen from the side.
	corner: float = 0.27
	#: Radius of the edge of the face.
	edge: float = 0.11
	#: How far the block reaches behind the bars.
	behind: float = 0.07
	#: How far the face stands proud of the outer bar.
	proud: float = 0.24
	#: Number of grip lines.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.36
	#: Width and length of a grip line, which stands upright.
	grip_line: tuple[float, float] = (0.11, 0.74)
	#: Depth of a grip line.
	grip_depth: float = 0.08


#: The latch.
LATCH = LatchDimensions()

#: Camera setups of the stepladder, by shot name.
STEPLADDER_SHOTS = MappingProxyType(
	{
		# The climbing side leads to the left and the rear frame stands to the right.
		"hero": Shot(
			azimuth_deg=-50.0,
			elevation_deg=21.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1600),
			rig="large",
			# The front edges of the treads face the left lift squarely and would be lighter than the light pane.
			panel_gains=(("left-lift", 0.82),),
		),
	}
)
