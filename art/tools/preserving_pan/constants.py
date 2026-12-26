"""Measures of the preserving pan (cm).

X runs across the pan, Y toward the back, the near side is -Y. Z is up and the floor is Z zero. The pan is
built at about half its size, 18 cm over the bail, to suit the lights. Angles round the pan are in degrees,
counted from +X toward the back.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class PanDimensions:
	"""The turned body: a thick base plate, a straight flared wall and a rolled rim."""

	#: Radius of the base plate, which shows as a step round the foot.
	plate_radius: float = 5.45
	#: Height of the base plate.
	plate_height: float = 0.7
	#: Radius of the lower and of the upper edge of the plate.
	plate_edges: tuple[float, float] = (0.2, 0.07)
	#: Height at which the thin wall leaves the plate.
	foot_height: float = 0.76
	#: Radius of the outside of the wall there.
	foot_radius: float = 5.28
	#: How far the wall goes out for every unit that it goes up.
	flare: float = 0.3525
	#: Thickness of the wall, measured level.
	wall: float = 0.127
	#: Height of the floor inside.
	floor: float = 0.6
	#: Radius of the turn from the floor into the wall.
	turn: float = 0.9
	#: Height and radius of the middle of the rolled rim.
	bead_at: tuple[float, float] = (7.25, 7.68)
	#: Radius of the rolled rim.
	bead: float = 0.22
	#: Where the roll leaves the outside of the wall and where it meets the inside, as angles round it.
	bead_arc: tuple[float, float] = (-100.0, 195.0)
	#: Angle between two points of the roll.
	bead_step: float = 9.0
	#: Longest step along the profile, fine enough for the lip to bend it.
	spacing: float = 0.15

	@property
	def rim_top(self) -> float:
		return self.bead_at[0] + self.bead

	def radius_at(self, height: float) -> float:
		"""Radius of the outside of the wall at that height."""
		return self.foot_radius + (height - self.foot_height) * self.flare


#: The body.
PAN = PanDimensions()


@dataclass(frozen=True)
class LipDimensions:
	"""The pouring lip, pressed out of the rim on the left.

	It lies between the four outermost points of the rim and never reaches past them, so the middle of the
	bounds of the body stays on its axis, which the brushing runs round.
	"""

	#: Where the middle of the lip lies.
	angle: float = 213.0
	#: Angle from there to where the lip has faded out.
	half: float = 24.0
	#: How far the lip goes out.
	out: float = 0.9
	#: How far the rim sinks at its middle.
	dip: float = 0.5
	#: Height over which it fades down the wall, from the top of the rim.
	depth: float = 2.2


#: The pouring lip.
LIP = LipDimensions()


@dataclass(frozen=True)
class EarDimensions:
	"""The two ears: black lugs that grip the rim and carry the pivots of the bail."""

	#: Angles of the right and of the left ear.
	angles: tuple[float, float] = (0.0, 180.0)
	#: Height of the middle of the lug.
	lug_height: float = 7.75
	#: Size of the lug round the pan and upward.
	lug_size: tuple[float, float] = (1.1, 1.7)
	#: Radius of the lower and of the upper corners of the lug.
	lug_corners: tuple[float, float] = (0.25, 0.5)
	#: From how far to how far from the axis the lug reaches.
	lug_span: tuple[float, float] = (7.74, 8.3)
	#: Radius of the edges of the lug.
	lug_edge: float = 0.12


#: The ears.
EAR = EarDimensions()


@dataclass(frozen=True)
class BailDimensions:
	"""The bail of steel rod, which leans back over the far rim, and its black grip."""

	#: Radius of the rod.
	radius: float = 0.24
	#: Height of the pivots.
	height: float = 7.85
	#: How far from the axis the rod turns into the lugs.
	reach: float = 8.62
	#: How far from the axis its two ends lie, hidden in the lugs.
	end: float = 7.95
	#: Radius of the bend into a lug.
	bend: float = 0.32
	#: How far above level the bail leans back (degrees).
	lean_deg: float = 22.0
	#: Radius of the two shoulders of the arch.
	shoulder: float = 5.5
	#: Turn of each shoulder. The wide top turns the rest of the half turn (degrees).
	shoulder_deg: float = 55.0
	#: No bend of the rod turns further than this, so that an arc is laid in several (degrees).
	largest_bend_deg: float = 30.0
	#: A hair of straight between two bends, so that rounding never makes them overlap.
	joint: float = 0.002
	#: Longest step along the rod.
	spacing: float = 0.2
	#: Length and radius of the grip.
	grip: tuple[float, float] = (4.6, 0.6)
	#: Number of grooves round the grip.
	grooves: int = 8
	#: How far the grip hangs toward the pivots below the top of the arch, so the rod stays well inside it.
	grip_drop: float = 0.12


#: The bail.
BAIL = BailDimensions()


@dataclass(frozen=True)
class DialDimensions:
	"""The round dial of the thermometer, seen face on. Heights run from its middle toward the camera."""

	#: Radius of the case.
	radius: float = 1.7
	#: Radius of the face inside the ring.
	face: float = 1.45
	#: Height of the back, of the face and of the ring.
	levels: tuple[float, float, float] = (-0.35, 0.22, 0.35)
	#: Radius of the back edge, of the outer edge of the ring and of its inner edge.
	edges: tuple[float, float, float] = (0.25, 0.14, 0.04)
	#: How far the stem enters the back.
	stem_depth: float = 0.05


#: The dial.
DIAL = DialDimensions()


@dataclass(frozen=True)
class ProbeDimensions:
	"""The thin steel stem of the thermometer, which leaves the back of the dial and runs down inside the wall."""

	#: Where round the pan the thermometer is clipped.
	angle: float = -77.0
	#: Radius of the stem.
	radius: float = 0.14
	#: Height and distance from the axis of the corner behind the dial.
	elbow: tuple[float, float] = (10.4, 8.45)
	#: Height and distance from the axis of its tip.
	tip: tuple[float, float] = (2.2, 5.3)
	#: How far in front of that corner the middle of the dial lies.
	neck: float = 1.1
	#: Radius of the bend.
	bend: float = 0.5
	#: Longest step along the stem.
	spacing: float = 0.2


#: The stem.
PROBE = ProbeDimensions()


@dataclass(frozen=True)
class ClipDimensions:
	"""The orange spring clip: one bent strip over the rim with a thumb pad at its lower end and a boss on top.

	Places are (distance from the axis, height) in the upright plane through the axis at the clip.
	"""

	#: Corners of the middle line of the strip as (distance, height, bend radius), from the short inner leaf
	#: over the rim, down the wall and off it for the thumb.
	strip: tuple[tuple[float, float, float], ...] = (
		(7.22, 7.05, 0.0), (7.22, 7.7, 0.32), (8.11, 7.7, 0.42), (8.09, 7.12, 0.5), (7.6, 6.6, 0.42),
		(7.8, 6.12, 0.0),
	)
	#: Thickness of the strip.
	thickness: float = 0.27
	#: Width of the strip round the pan.
	width: float = 1.0
	#: Radius of the edges of the strip and of the pad.
	edge: float = 0.12
	#: Size of the thumb pad round the pan and along the strip. It is a hair wider and thicker than the strip,
	#: so that no two faces lie on each other.
	pad: tuple[float, float] = (1.02, 0.68)
	#: Thickness of the pad.
	pad_thickness: float = 0.29
	#: Radius of the lower and of the upper corners of the pad.
	pad_corners: tuple[float, float] = (0.34, 0.13)
	#: How far the middle of the pad lies from the last bend of the strip, down toward its end.
	pad_at: float = 0.62
	#: Number of grip lines on the pad.
	lines: int = 3
	#: Distance between grip lines.
	line_pitch: float = 0.17
	#: Width and height of a grip line.
	line: tuple[float, float] = (0.62, 0.07)
	#: Depth of a grip line.
	line_depth: float = 0.05
	#: Height at which the stem passes through the boss on top of the strip.
	boss_height: float = 7.86
	#: Radius of the boss.
	boss_radius: float = 0.27
	#: How far below and above that height the boss reaches.
	boss_span: tuple[float, float] = (-0.1, 0.22)
	#: Radius of the edge of the boss.
	boss_edge: float = 0.08


#: The clip.
CLIP = ClipDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The print and the pointer on the face of the dial. Angles run clockwise from straight up (degrees)."""

	#: Temperatures at the two ends of the scale.
	ends: tuple[float, float] = (40.0, 200.0)
	#: Angle of the lower end. The upper end lies as far on the other side.
	sweep_deg: float = 150.0
	#: Degrees of temperature from one tick to the next, to a long tick and to a number.
	steps: tuple[float, float, float] = (10.0, 20.0, 40.0)
	#: Distance from the middle to the outer ends of the ticks.
	radius: float = 1.37
	#: Length and width of a long and of a short tick.
	long: tuple[float, float] = (0.21, 0.07)
	#: Length and width of a short tick.
	short: tuple[float, float] = (0.12, 0.035)
	#: Distance from the middle to the middles of the numbers.
	number_radius: float = 0.75
	#: The same for the number straight above the middle, which stands further out to stay off the pointer.
	top_number_radius: float = 0.92
	#: Cap height of the numbers.
	cap_height: float = 0.25
	#: The unit and the height of its middle from the middle of the dial.
	unit: tuple[str, float] = ("°C", -1.1)
	#: Cap height of the unit.
	unit_height: float = 0.28
	#: Where the pointer stands, where jam sets.
	setting: float = 105.0
	#: Length of the pointer from the middle to its tip and to its tail.
	pointer: tuple[float, float] = (1.22, 0.36)
	#: Width of the pointer at its tail and at its tip.
	pointer_widths: tuple[float, float] = (0.15, 0.045)
	#: From how far to how far above the face the pointer lies.
	pointer_span: tuple[float, float] = (0.03, 0.08)
	#: Radius of the hub and the height of its front above the face.
	hub: tuple[float, float] = (0.19, 0.13)
	#: Radius of the edges of the pointer and of the hub.
	edge: float = 0.015


#: The scale.
SCALE = ScaleDimensions()


@dataclass(frozen=True)
class LitreDimensions:
	"""The litre marks printed inside the far wall."""

	#: Where round the pan the middle of the column of marks lies.
	angle: float = 82.0
	#: The last mark, its height and the litres it stands for.
	full: tuple[int, float] = (9, 5.9)
	#: Length and height of the mark of a litre and of the fifth and last ones.
	mark: tuple[float, float] = (0.75, 0.09)
	#: Length of the fifth and of the last mark.
	long_mark: float = 1.15
	#: The words beside the last mark.
	label: str = "9 l"
	#: Cap height of the label.
	cap_height: float = 0.95
	#: Room between the last mark and the label.
	gap: float = 0.3


#: The litre marks.
LITRES = LitreDimensions()

PRESERVING_PAN_SHOTS = MappingProxyType(
	{
		# The dial stands to the near right, the lip points left and the bail leans away.
		"hero": Shot(
			azimuth_deg=25.0,
			elevation_deg=29.0,
			roll_deg=0.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1400, 1040),
			rig="large",
			# The wall leans out and mirrors the floor in front, where this dim card lies. Raised, it draws the
			# one broad band of light on the outside. The left strip is lowered, or the left flank is as white as
			# the light pane and loses its outline on it.
			panel_gains=(("front-dim", 18.0), ("left-strip", 0.55)),
		),
	}
)
