"""Dimensions and camera shots of the roof ladder with its ridge hook.

Units are cm of the model, which is built at about one twentieth of a real ladder
so that it is about 23 cm long with its hook and suits the lights of the studio.

The ladder lies on a roof that is not shown. Parts are placed by three measures:
along the ladder from its low end toward the ridge, across it (the near side is
negative) and out of the roof. The slope climbs toward -X.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from fittings.types import WheelSpec
from materials.types import Finish
from shared_types import Fit, Shot

#: The two sides of the ladder by name, as the sign of the measure across.
SIDES = MappingProxyType({"near": -1.0, "far": 1.0})


@dataclass(frozen=True)
class RoofDimensions:
	"""The roof the ladder is made for."""

	#: Angle of both slopes from level (degrees).
	pitch_deg: float = 28.0


#: The roof.
ROOF = RoofDimensions()


@dataclass(frozen=True)
class StileDimensions:
	"""The two aluminium stiles, whose middles lie at zero out of the roof."""

	#: Size out of the roof, which is the broad face that looks sideways.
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
	#: Width over both stiles.
	width: float = 5.4
	#: Length from the low end to the head.
	length: float = 17.2

	@property
	def middle(self) -> float:
		"""Distance of the middle of each stile from the middle of the ladder."""
		return (self.width - self.thickness) / 2

	@property
	def inner_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks inward."""
		return self.middle - self.thickness / 2 - self.crown

	@property
	def outer_face(self) -> float:
		"""Distance from the middle of the ladder to the crown of the face that looks outward."""
		return self.middle + self.thickness / 2 + self.crown


#: The stiles.
STILE = StileDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The black caps on the ends of the stiles. The arms of the hook leave through those at the head."""

	#: How far a cap is larger than the stile on every side.
	lap: float = 0.08
	#: Length of stile inside a cap.
	cover: float = 0.6
	#: How far a cap reaches beyond the stile.
	beyond: float = 0.16
	#: Radius of the hidden edge and of the free edge.
	edges: tuple[float, float] = (0.02, 0.14)


#: The caps.
CAP = CapDimensions()


@dataclass(frozen=True)
class TreadDimensions:
	"""The flat off-white treads, which lie in the plane of the ladder, and their black brackets."""

	#: Number of treads.
	count: int = 7
	#: Distance from one tread to the next.
	pitch: float = 2.4
	#: Distance of the first tread from the low end.
	first: float = 1.4
	#: Size along the ladder and out of the roof.
	size: tuple[float, float] = (1.0, 0.35)
	#: Height of the middle of a tread out of the roof.
	level: float = 0.2
	#: Radius of the long edges.
	ease: float = 0.14
	#: Radius of the edges at both ends, which sit in the brackets.
	end_edge: float = 0.02
	#: Thickness of a bracket, seen between tread and stile.
	bracket: float = 0.16
	#: How far a bracket is larger than the tread on every side.
	lap: float = 0.07
	#: Radius of both edges round the faces of a bracket.
	bracket_edge: float = 0.05
	#: How far a tread reaches into its bracket.
	sink: float = 0.07

	def along(self, number: int) -> float:
		"""Where the tread of that number lies, counted from 1 at the low end."""
		return self.first + (number - 1) * self.pitch


#: The treads.
TREAD = TreadDimensions()


@dataclass(frozen=True)
class StripDimensions:
	"""The black ribbed strip let into the face of each tread."""

	#: Size along the ladder and across it.
	size: tuple[float, float] = (0.5, 3.6)
	#: Height of the face above the tread.
	proud: float = 0.05
	#: How far the strip reaches into the tread.
	sink: float = 0.04
	#: Corner radius in plan.
	corner: float = 0.14
	#: Radius of the edge of the face.
	edge: float = 0.025
	#: Radius of the edge of the hidden underside.
	foot_edge: float = 0.005
	#: Number of grooves, which run across the ladder.
	grooves: int = 2
	#: Distance between grooves.
	groove_pitch: float = 0.18
	#: Width of a groove.
	groove_width: float = 0.07
	#: Depth of a groove.
	groove_depth: float = 0.045
	#: Radius of the lip of a groove.
	groove_lip: float = 0.015


#: The strips.
STRIP = StripDimensions()


@dataclass(frozen=True)
class PadDimensions:
	"""The black rubber pads under each stile, which lie on the tiles."""

	#: Where along the ladder the middles of the pads lie, so that a tread hides most of each far pad.
	along: tuple[float, ...] = (3.4, 8.6, 13.4)
	#: Size along the ladder and across it.
	size: tuple[float, float] = (1.2, 0.8)
	#: How far a pad stands below the stile.
	thickness: float = 0.35
	#: How far it reaches up into the stile.
	sink: float = 0.1
	#: Corner radius in plan.
	corner: float = 0.25
	#: Radius of the edges.
	edge: float = 0.1
	#: Number of grooves across the face on the tiles.
	grooves: int = 3
	#: Distance between grooves.
	groove_pitch: float = 0.34
	#: Width of a groove.
	groove_width: float = 0.11
	#: Depth of a groove.
	groove_depth: float = 0.08
	#: Radius of the lip of a groove.
	groove_lip: float = 0.02


#: The pads.
PAD = PadDimensions()


@dataclass(frozen=True)
class MarkDimensions:
	"""The screws at the treads and the rating on its plate near the low end."""

	#: Radius of the head of a screw.
	screw_radius: float = 0.22
	#: The length of the ladder, as it is printed.
	rating: str = "4 m"
	#: Cap height of the rating.
	rating_height: float = 0.6
	#: How squarely a point of the section must look outward to be part of the face that carries the plate and print.
	rating_face: float = 0.3


#: The screws and the rating.
MARK = MarkDimensions()


@dataclass(frozen=True)
class PlateDimensions:
	"""The off-white plate on the near stile that carries the rating, so that dark print does not lie on
	aluminium. It follows the crown of the face."""

	#: Where its middle lies along the ladder, midway between the fifth and sixth screws.
	along: float = 12.2
	#: Height of its middle out of the roof.
	level: float = 0.0
	#: Size along the ladder, which leaves a gap to each screw head, and out of the roof.
	size: tuple[float, float] = (1.7, 0.8)
	#: Corner radius seen from the side.
	corner: float = 0.14
	#: How far its face stands above the stile.
	proud: float = 0.05
	#: Radius of the edge of its face.
	ease: float = 0.035
	#: Steps in which a corner is sampled, which also carry the eased edge.
	corner_steps: int = 9
	#: Longest step between two rows or columns over its middle, fine enough to follow the crown.
	spacing: float = 0.05
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 60.0


#: The plate of the rating.
PLATE = PlateDimensions()


@dataclass(frozen=True)
class HookDimensions:
	"""The ridge hook: two arms of steel tube, a cross bar where they leave and a rubber bar at their ends."""

	#: Radius of an arm.
	radius: float = 0.36
	#: Where an arm starts, inside the cap of its stile. It is thicker than the stile is wide, so no further in.
	root: float = 16.8
	#: The corner where it leaves the straight and starts to rise, along the ladder, and the radius of that bend.
	lift: tuple[float, float] = (18.25, 2.0)
	#: How steeply it rises from there, from the line of the ladder (degrees).
	rise_deg: float = 55.0
	#: Length of the straight rise between that bend and the crest.
	rise: float = 0.6
	#: The one radius of the crest over the ridge.
	crest_radius: float = 2.05
	#: Turn of the whole crest, from the rise to the leg down the far slope (degrees).
	crest_deg: float = 160.0
	#: Equal bends the crest is laid in, end to end, as no single corner can turn that far.
	crest_bends: int = 3
	#: A hair of straight between two bends of the crest, so that rounding never makes them overlap.
	joint: float = 0.002
	#: Length of the straight leg down to the rubber bar.
	leg: float = 2.55
	#: Radius of the steel collar that holds an arm in the bar.
	collar_radius: float = 0.47
	#: Length of a collar, and how far it reaches into the bar.
	collar: tuple[float, float] = (0.36, 0.08)
	#: Radius of the edges of a collar.
	collar_edge: float = 0.07
	#: Longest step along an arm.
	spacing: float = 0.15
	#: Radius of the rubber bar.
	bar_radius: float = 0.55
	#: How far the rubber bar reaches past the middle of each arm.
	bar_reach: float = 0.56
	#: Number of grooves round the rubber bar.
	bar_grooves: int = 13
	#: Where the cross bar lies along the ladder.
	cross_along: float = 17.85
	#: Radius of the cross bar.
	cross_radius: float = 0.24


#: The hook.
HOOK = HookDimensions()


@dataclass(frozen=True)
class LeverDimensions:
	"""The orange lever that clamps the hook to the ladder, in the middle of the cross bar."""

	#: Size along the lever and across the ladder.
	size: tuple[float, float] = (1.9, 0.9)
	#: Distance of the middle of the paddle from the cross bar.
	reach: float = 0.7
	#: How far the paddle stands up from the plane of the ladder (degrees).
	lift_deg: float = 18.0
	#: Height of the underside and the face of the paddle from the axis of the bar.
	span: tuple[float, float] = (-0.02, 0.44)
	#: Corner radius in plan.
	corner: float = 0.34
	#: Radius of the edge of the face.
	edge: float = 0.12
	#: Radius of the boss that turns about the bar.
	boss_radius: float = 0.34
	#: Radius of the edges of the boss.
	boss_edge: float = 0.08
	#: Number of grip lines.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.3
	#: Width and length of a grip line.
	grip_line: tuple[float, float] = (0.11, 0.56)
	#: Depth of a grip line.
	grip_depth: float = 0.08


#: The lever.
LEVER = LeverDimensions()


@dataclass(frozen=True)
class WheelMountDimensions:
	"""The steel bracket and axle that carry a wheel beside the head of each stile."""

	#: Where the axle lies along the ladder and out of the roof.
	axle: tuple[float, float] = (15.7, 1.35)
	#: Half the width of the foot of a bracket along the ladder.
	foot: float = 0.5
	#: Height of the foot out of the roof.
	foot_level: float = -0.3
	#: Radius of the bracket about the axle.
	head: float = 0.26
	#: Thickness of a bracket.
	thickness: float = 0.14
	#: Radius of the edges of a bracket.
	edge: float = 0.05
	#: Room between the bracket and the tyre.
	clearance: float = 0.05
	#: Radius of the axle.
	axle_radius: float = 0.14


#: The wheel mounts.
MOUNT = WheelMountDimensions()

#: A wheel of the ridge end. Its middle and axle are set by the tool, which knows the slope.
WHEEL = WheelSpec(
	name="wheel",
	middle=(0.0, 0.0, 0.0),
	axle=(0.0, -1.0, 0.0),
	radius=0.92,
	width=0.42,
	disc_radius=0.58,
	roundness=0.6,
	disc_finish=Finish.OFF_WHITE_PLASTIC,
)

#: Camera setups of the roof ladder, by shot name.
ROOF_LADDER_SHOTS = MappingProxyType(
	{
		# The ladder climbs to the upper left, seen from its low end.
		"hero": Shot(
			azimuth_deg=-14.0,
			elevation_deg=34.0,
			roll_deg=-6.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1026),
			rig="large",
		),
	}
)
