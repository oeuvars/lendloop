"""Dimensions and camera shots of the stand mixer.

The model is built at 1 to 2, so that a mixer of 37 cm with its rail of tools suits the lights of the studio.
Measures are written as the real mixer's in cm over SCALE. The few that are about the picture alone, the
cells of the meshes, the seams and the roundings of the prints, are cm of the model.

The table is Z zero, the head points toward -X and the camera stands on the -Y side.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner, SeamLip
from shared_types import Fit, Shot

#: Real centimetres to one centimetre of the model.
SCALE = 2.0


def _modelled(*rows: tuple[float, ...]) -> tuple[tuple[float, ...], ...]:
	"""Rows of real centimetres as rows of the model."""
	return tuple(tuple(value / SCALE for value in row) for row in rows)


@dataclass(frozen=True)
class HeadDimensions:
	"""The head as sections across X: each a superellipse, wide and tall by the stations, closed softly at both ends."""

	#: Rows of (x, underside, top, half width), from the nose to the back.
	stations: tuple[tuple[float, ...], ...] = _modelled(
		(-17.2, 20.7, 26.3, 4.75),
		(-11.0, 20.05, 26.95, 5.05),
		(-5.0, 19.65, 27.7, 5.25),
		(1.0, 19.5, 28.35, 5.4),
		(7.0, 19.45, 28.65, 5.5),
		(12.0, 19.45, 28.45, 5.45),
		(17.4, 19.6, 27.5, 5.1),
	)
	#: Height of the widest line of a section, as a share of the way from the underside to the top.
	waist: float = 0.44
	#: Power of the section across Y.
	across: float = 2.55
	#: Power of the section above the widest line, soft, so that the top falls away to both flanks.
	above: float = 2.4
	#: Power of the section below it, a little fuller, so that the underside is calm.
	below: float = 3.2
	#: The nose as (tip, length over which it closes, power of its curve).
	nose: tuple[float, float, float] = (-17.2 / SCALE, 6.4 / SCALE, 2.5)
	#: The back, the same way.
	back: tuple[float, float, float] = (17.5 / SCALE, 5.6 / SCALE, 2.5)


#: The head.
HEAD = HeadDimensions()


@dataclass(frozen=True)
class ColumnDimensions:
	"""The column as sections across Z, its front hollowed in one long curve that leans over the bowl."""

	#: Rows of (z, front x, back x, half width), from the base up into the head.
	stations: tuple[tuple[float, ...], ...] = _modelled(
		(0.4, 4.4, 17.0, 5.3),
		(3.0, 5.6, 16.8, 4.95),
		(6.0, 7.45, 16.35, 4.7),
		(10.0, 8.35, 16.15, 4.6),
		(14.0, 8.0, 16.35, 4.75),
		(18.6, 6.6, 16.9, 5.1),
		(21.6, 5.4, 17.05, 5.15),
	)
	#: Power of the section in plan.
	plan: float = 3.2
	#: Underside and top, both hidden, the one in the base and the other in the head.
	span: tuple[float, float] = (0.4 / SCALE, 21.6 / SCALE)
	#: Edge radius of both.
	edge: float = 1.2 / SCALE


#: The column.
COLUMN = ColumnDimensions()


@dataclass(frozen=True)
class BaseDimensions:
	"""The plate that the column and the bowl stand on, with the low ring round the foot of the bowl."""

	#: Front and back along X.
	span_x: tuple[float, float] = (-15.0 / SCALE, 17.4 / SCALE)
	#: Half of the depth along Y.
	half_depth: float = 10.0 / SCALE
	#: Corner radius in plan.
	corner: float = 6.4 / SCALE
	#: Underside and top.
	span_z: tuple[float, float] = (0.35 / SCALE, 2.9 / SCALE)
	#: Edge radius of the top and of the underside.
	edges: tuple[float, float] = (1.0 / SCALE, 0.35 / SCALE)
	#: Outer and inner radius of the ring round the bowl.
	ring: tuple[float, float] = (8.1 / SCALE, 6.55 / SCALE)
	#: How far the ring stands over the plate.
	ring_height: float = 0.65 / SCALE
	#: Edge radius of the ring.
	ring_edge: float = 0.3 / SCALE


#: The base.
BASE = BaseDimensions()


@dataclass(frozen=True)
class MouldingSettings:
	"""How the parts of the body grow into each other and how it is meshed."""

	#: Fillet between the column and the head.
	head_fillet: float = 1.0 / SCALE
	#: Fillet between the column and the base, in front, at the sides and at the back.
	base_fillets: tuple[float, float, float] = (1.1 / SCALE, 3.0 / SCALE, 1.6 / SCALE)
	#: Where the front fillet ends and the side fillet has grown in, and where it begins to shrink again.
	fillet_turns: tuple[float, float, float, float] = (5.5 / SCALE, 10.0 / SCALE, 13.0 / SCALE, 16.5 / SCALE)
	#: Fillet between the ring and the plate.
	ring_fillet: float = 0.4 / SCALE
	#: Height of the seam that the head tilts on.
	tilt_height: float = 18.55 / SCALE
	#: The part line along the head, as rows of (x, z), a long curve that runs with the top.
	part_line: tuple[tuple[float, float], ...] = _modelled(
		(-17.4, 23.9),
		(-11.0, 24.7),
		(-5.0, 25.45),
		(1.0, 26.05),
		(7.0, 26.4),
		(12.0, 26.2),
		(17.6, 24.7),
	)
	#: Cell of the mesh.
	cell: float = 0.06
	#: Cell of the floors behind the seams.
	core_cell: float = 0.09
	#: Room round the solid in its bounds.
	clearance: float = 0.4
	#: How far behind the skin the floor of the part line and of the tilt seam lie.
	core_insets: tuple[float, float] = (0.11, 0.17)
	#: How far above and below the tilt seam its dark floor reaches.
	core_reach: float = 0.2


#: The moulding.
MOULDING = MouldingSettings()

#: The thin dark seam that the head tilts on.
TILT_SEAM = SeamLip(gap=0.09, edge=0.03, depth=0.2)

#: The part line of the head.
PART_SEAM = SeamLip(gap=0.045, edge=0.022, depth=0.14)


@dataclass(frozen=True)
class VentDimensions:
	"""The dot grille on the flank behind the knob."""

	#: Middle of the grille as (x, z).
	center: tuple[float, float] = (13.3 / SCALE, 22.7 / SCALE)
	#: Distance between holes.
	pitch: float = 0.78 / SCALE
	#: Number of columns and rows.
	count: tuple[int, int] = (4, 4)
	#: Radius of a hole.
	radius: float = 0.22 / SCALE
	#: Depth of the floor of a hole under the skin.
	floor: float = 0.08


#: The dot grille on the flank behind the knob.
VENTS = VentDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The orange speed knob on the near flank: a fluted ring under a flat face with a notch."""

	#: Middle on the flank as (x, z).
	center: tuple[float, float] = (8.5 / SCALE, 22.95 / SCALE)
	#: Radius of the fluted ring.
	radius: float = 2.08 / SCALE
	#: Where the ring starts inside the flank and where it ends, along the axis.
	ring_span: tuple[float, float] = (-0.3 / SCALE, 1.3 / SCALE)
	#: Edge radius of the ring.
	ring_edge: float = 0.16 / SCALE
	#: Edge radius of the ring at its hidden inner side, all but sharp.
	inner_edge: float = 0.005
	#: Number of rounded flutes.
	flutes: int = 36
	#: Depth of a flute.
	flute_depth: float = 0.2 / SCALE
	#: Power of the wave of a flute. Above two the ridges are broad and round and the hollows narrow.
	flute_power: float = 3.2
	#: Segments of one flute round the ring.
	flute_segments: int = 12
	#: Radius within the flutes.
	core_radius: float = 1.7 / SCALE
	#: Radius of the face.
	face_radius: float = 1.82 / SCALE
	#: Where the face starts and ends along the axis.
	face_span: tuple[float, float] = (1.0 / SCALE, 1.65 / SCALE)
	#: Edge radius of the face at its foot and at its front.
	face_edges: tuple[float, float] = (0.04 / SCALE, 0.24 / SCALE)
	#: Inner and outer end of the notch, out from the axis.
	notch_span: tuple[float, float] = (0.45 / SCALE, 1.45 / SCALE)
	#: Width of the notch.
	notch_width: float = 0.34 / SCALE
	#: Depth of the notch.
	notch_depth: float = 0.16 / SCALE
	#: Radius of its lip.
	notch_lip: float = 0.05 / SCALE
	#: Width of the light bar in the notch.
	bar_width: float = 0.18 / SCALE
	#: Segments round the face.
	segments: int = 96


#: The speed knob.
KNOB = KnobDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The seven speeds printed round the left of the knob, angles from +X toward +Z."""

	#: Angle of speed 0 and of speed 6.
	angles_deg: tuple[float, float] = (218.0, 142.0)
	#: Speeds, one tick each.
	speeds: int = 7
	#: Inner and outer end of a tick, out from the axis of the knob.
	tick_span: tuple[float, float] = (2.45 / SCALE, 2.95 / SCALE)
	#: Width of a tick.
	tick_width: float = 0.16 / SCALE
	#: Pieces that a tick is cut into along its length.
	tick_cuts: int = 4
	#: Out from the axis to the middle of a number.
	number_reach: float = 3.55 / SCALE
	#: Cap height of the numbers.
	cap_height: float = 0.7 / SCALE


#: The scale of the knob.
SPEEDS = ScaleDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The round hinge cap on the near flank, at the tilt seam over the column. It lies along the skin."""

	#: Middle on the flank as (x, z).
	center: tuple[float, float] = (12.3 / SCALE, 18.55 / SCALE)
	#: Radius of the cap.
	radius: float = 1.45 / SCALE
	#: Height of its face over the skin.
	proud: float = 0.2 / SCALE
	#: Radius of its rounded edge.
	edge: float = 0.2 / SCALE
	#: How far its wall runs under the skin.
	root: float = 0.3 / SCALE
	#: Width of the gap round it, as wide as the seam that it sits on.
	gap: float = 0.078
	#: How far past that gap the dark floor behind it reaches.
	bed_margin: float = 0.12
	#: Rings of the flat face, of the rounded edge and segments round.
	rings: tuple[int, int, int] = (8, 8, 96)


#: The hinge cap.
CAP = CapDimensions()


@dataclass(frozen=True)
class BowlDimensions:
	"""The steel bowl: a foot, a belly, a wall that is all but upright and a rim rolled outward."""

	#: Position of its axis along X.
	x: float = -5.4 / SCALE
	#: Height of its underside, on the plate.
	bottom: float = 2.88 / SCALE
	#: Radius of the foot.
	foot_radius: float = 6.45 / SCALE
	#: Rows of (z, radius) of the outer skin, from the foot to the rim.
	belly: tuple[tuple[float, ...], ...] = _modelled(
		(3.75, 6.45),
		(4.5, 8.35),
		(5.9, 9.9),
		(8.0, 10.75),
		(10.6, 10.95),
		(13.2, 11.03),
		(15.55, 11.18),
	)
	#: Thickness of the wall.
	wall: float = 0.12 / SCALE
	#: Height of the inner floor.
	floor: float = 3.4 / SCALE
	#: Radius of the round under the foot.
	foot_round: float = 0.24 / SCALE
	#: Radius of the round between the inner wall and the floor.
	floor_round: float = 0.48 / SCALE
	#: Steps of each of those two rounds.
	round_steps: int = 8
	#: Half of the height over which the slope of the belly is measured.
	slope_probe: float = 0.12 / SCALE
	#: Radius of the rolled bead of the rim.
	bead: float = 0.36 / SCALE
	#: Radius of the middle of the bead.
	bead_radius: float = 11.3 / SCALE
	#: Height of its middle.
	bead_height: float = 15.55 / SCALE
	#: Points of the belly.
	steps: int = 96
	#: Segments round the bead.
	bead_segments: int = 48


#: The bowl.
BOWL = BowlDimensions()


@dataclass(frozen=True)
class MarkDimensions:
	"""The capacity etched on the bowl and the two lines under it that read a level."""

	#: The word.
	text: str = "5 l"
	#: Turn of its middle about the axis, from -Y toward -X (degrees).
	azimuth_deg: float = 36.0
	#: Height of the middle of the capitals.
	height: float = 11.4 / SCALE
	#: Cap height.
	cap_height: float = 1.3 / SCALE
	#: Heights of the two level lines.
	lines: tuple[float, float] = (9.7 / SCALE, 8.5 / SCALE)
	#: Lengths of the two level lines.
	lengths: tuple[float, float] = (2.5 / SCALE, 1.7 / SCALE)
	#: Width of a line.
	width: float = 0.14 / SCALE


#: The marks of the bowl.
MARKS = MarkDimensions()


@dataclass(frozen=True)
class HubDimensions:
	"""The drive under the head: a black ring and a steel shaft end."""

	#: Height of the underside of the head over the bowl.
	seat: float = 19.65 / SCALE
	#: How far the ring reaches up into the head.
	root: float = 1.2 / SCALE
	#: Radius of the ring.
	radius: float = 3.55 / SCALE
	#: How far its face hangs under the seat.
	drop: float = 1.45 / SCALE
	#: Edge radius of the face.
	edge: float = 0.4 / SCALE
	#: Radius of the dish in the face.
	dish_radius: float = 2.2 / SCALE
	#: Depth of the dish.
	dish_depth: float = 0.35 / SCALE
	#: Radius of the shaft end.
	shaft_radius: float = 1.15 / SCALE
	#: How far the shaft end hangs under the seat.
	shaft_drop: float = 3.2 / SCALE
	#: Chamfer of its end.
	chamfer: float = 0.2 / SCALE


#: The drive.
HUB = HubDimensions()


@dataclass(frozen=True)
class RailDimensions:
	"""The off-white rail that the three tools stand in."""

	#: Both ends along X.
	span_x: tuple[float, float] = (1.0 / SCALE, 25.9 / SCALE)
	#: Both long sides along Y.
	span_y: tuple[float, float] = (-18.4 / SCALE, -12.8 / SCALE)
	#: Height.
	height: float = 2.0 / SCALE
	#: Edge radius of the underside and of the top.
	edges: tuple[float, float] = (0.2 / SCALE, 0.6 / SCALE)
	#: Where the dimples are along X, one for each tool.
	dimples: tuple[float, float, float] = (5.0 / SCALE, 14.1 / SCALE, 21.85 / SCALE)
	#: Radius of a dimple.
	dimple_radius: float = 1.3 / SCALE
	#: Depth of a dimple.
	dimple_depth: float = 0.35 / SCALE
	#: Radius of its lip.
	dimple_lip: float = 0.18 / SCALE
	#: Radius of the dark floor in a dimple.
	floor_radius: float = 1.22 / SCALE
	#: Segments round a dimple.
	segments: int = 64

	@property
	def middle_y(self) -> float:
		"""Middle of the depth."""
		return (self.span_y[0] + self.span_y[1]) / 2

	@property
	def floor(self) -> float:
		"""Height of the floors of the dimples."""
		return self.height - self.dimple_depth


#: The rail.
RAIL = RailDimensions()


@dataclass(frozen=True)
class StemDimensions:
	"""The shaft on top of each of the three tools."""

	#: Radius of the shaft.
	radius: float = 0.72 / SCALE
	#: Radius and height of the collar under it.
	collar: tuple[float, float] = (1.08 / SCALE, 0.9 / SCALE)
	#: Edge radius of the collar.
	collar_edge: float = 0.25 / SCALE
	#: Chamfer of the end of the shaft.
	chamfer: float = 0.2 / SCALE
	#: Height of the pin under the end of the shaft.
	pin_depth: float = 0.9 / SCALE
	#: Radius of the pin.
	pin_radius: float = 0.24 / SCALE
	#: How far the pin stands out of the shaft.
	pin_reach: float = 0.45 / SCALE
	#: Direction of the pin, out to the camera's left, where it shows as a stud beside the shaft.
	pin_heading: tuple[float, float, float] = (-0.85, -0.53, 0.0)
	#: Edge radius where the collar meets the shaft, all but sharp.
	shoulder_edge: float = 0.01


#: The shafts.
STEM = StemDimensions()


@dataclass(frozen=True)
class WhiskDimensions:
	"""Four loops of steel wire in a pear shape."""

	#: Position along X.
	x: float = 5.0 / SCALE
	#: Rows of (height, reach) of a wire from the bottom to the collar.
	pear: tuple[tuple[float, float], ...] = _modelled(
		(0.55, 1.45),
		(1.5, 2.9),
		(3.1, 3.55),
		(5.2, 3.0),
		(7.0, 1.85),
		(8.5, 0.85),
		(9.45, 0.55),
	)
	#: Turn of each loop about the axis, none seen edge on or across (degrees).
	turns_deg: tuple[float, ...] = (32.0, 77.0, 122.0, 167.0)
	#: Height of the middle of each loop at the bottom, less than a wire apart, so that all meet in one knot.
	crossings: tuple[float, ...] = (0.0, 0.07 / SCALE, 0.14 / SCALE, 0.21 / SCALE)
	#: Radius of a wire.
	wire: float = 0.175 / SCALE
	#: Height of the collar over the bottom.
	collar: float = 8.9 / SCALE
	#: Height of the end of the shaft.
	height: float = 12.7 / SCALE
	#: Distance between sections of a wire.
	spacing: float = 0.07
	#: Segments round a wire.
	segments: int = 16


#: The whisk.
WHISK = WhiskDimensions()


@dataclass(frozen=True)
class PaddleDimensions:
	"""The flat beater of cast aluminium: a shield with a middle bar and two openings."""

	#: Position along X.
	x: float = 14.1 / SCALE
	#: Right half and left half of the shield as (x, height, fillet).
	outline: tuple[Corner, ...] = (
		(-1.05 / SCALE, 0.0, 0.9 / SCALE),
		(1.05 / SCALE, 0.0, 0.9 / SCALE),
		(4.4 / SCALE, 4.3 / SCALE, 2.4 / SCALE),
		(4.1 / SCALE, 8.6 / SCALE, 1.6 / SCALE),
		(1.0 / SCALE, 10.0 / SCALE, 1.0 / SCALE),
		(-1.0 / SCALE, 10.0 / SCALE, 1.0 / SCALE),
		(-4.1 / SCALE, 8.6 / SCALE, 1.6 / SCALE),
		(-4.4 / SCALE, 4.3 / SCALE, 2.4 / SCALE),
	)
	#: The opening on the right as (x, height, fillet). The one on the left mirrors it.
	opening: tuple[Corner, ...] = (
		(0.55 / SCALE, 1.75 / SCALE, 0.35 / SCALE),
		(1.25 / SCALE, 1.75 / SCALE, 0.6 / SCALE),
		(3.15 / SCALE, 4.45 / SCALE, 1.5 / SCALE),
		(2.95 / SCALE, 7.65 / SCALE, 0.9 / SCALE),
		(0.55 / SCALE, 8.4 / SCALE, 0.35 / SCALE),
	)
	#: Thickness.
	thickness: float = 1.0 / SCALE
	#: Edge radius.
	edge: float = 0.32 / SCALE
	#: Height of the collar over the bottom.
	collar: float = 9.55 / SCALE
	#: Height of the end of the shaft.
	height: float = 12.7 / SCALE
	#: Cell of its mesh.
	cell: float = 0.035


#: The paddle.
PADDLE = PaddleDimensions()


@dataclass(frozen=True)
class HookDimensions:
	"""The dough hook: a round rod bent to an S that ends in a rounded tip."""

	#: Position of the shaft along X.
	x: float = 22.5 / SCALE
	#: Points of the rod as (x from the shaft, height), from the collar to the tip.
	points: tuple[tuple[float, float], ...] = _modelled(
		(0.0, 10.2),
		(0.1, 8.9),
		(1.45, 7.45),
		(2.15, 5.8),
		(1.35, 4.25),
		(-0.45, 3.2),
		(-1.65, 2.05),
		(-1.35, 0.85),
		(0.0, 0.6),
	)
	#: Heading of the rod where it reaches the tip, as (x, height).
	tip_heading: tuple[float, float] = (1.0, 0.25)
	#: Radius of the rod.
	radius: float = 0.68 / SCALE
	#: Height of the collar.
	collar: float = 9.7 / SCALE
	#: Height of the end of the shaft.
	height: float = 12.7 / SCALE
	#: Height of the dimple's floor over the bottom of the rod's own zero.
	sink: float = 0.1 / SCALE
	#: Distance between sections of the rod.
	spacing: float = 0.07
	#: Segments round the rod.
	segments: int = 40
	#: Steps of the rounded tip.
	tip_steps: int = 12


#: The dough hook.
HOOK = HookDimensions()


@dataclass(frozen=True)
class FootDimensions:
	"""The black gap line under the base."""

	#: How far it is set back behind the outline of the base.
	inset: float = 0.6 / SCALE
	#: Height.
	height: float = 0.55 / SCALE
	#: Edge radius.
	edge: float = 0.08 / SCALE


#: The feet.
FEET = FootDimensions()

STAND_MIXER_SHOTS = MappingProxyType(
	{
		# The nose and the near flank, the bowl under the head and the rail of tools in front of the column.
		"hero": Shot(
			azimuth_deg=32.0,
			elevation_deg=18.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1160),
			rig_azimuth_deg=-32.0,
			rig="box",
			# The front wall of the base and the rail a step up, which lifts the whole body.
			panel_gains=(("front-card", 1.5),),
		),
	}
)
