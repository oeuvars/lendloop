"""Dimensions and camera shots of the carpet cleaner.

The model is built at 1 to 3, so that a cleaner of a metre suits the lights of the studio. Measures are written as
the real machine's in cm over SCALE. Cells of meshes are cm of the model.

The floor is Z zero, the nozzle points toward -X and the camera stands on the -Y side. The upright part leans back
about a line along Y. Its measures are (a, h): h up the upright from that line and a across it, negative toward the
front. A leaning outline written as rows of (a, h, corner radius) is turned into the world by Lean.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import SeamLip
from shared_types import Fit, Shot

#: Real centimetres to one centimetre of the model.
SCALE = 3.0


def _modelled(*rows: tuple[float, ...]) -> tuple[tuple[float, ...], ...]:
	"""Rows of real centimetres as rows of the model."""
	return tuple(tuple(value / SCALE for value in row) for row in rows)


def _span(low: float, high: float) -> tuple[float, float]:
	"""Two real measures as measures of the model."""
	return (low / SCALE, high / SCALE)


@dataclass(frozen=True)
class LeanDimensions:
	"""How the upright part leans back."""

	#: Where the line that it leans about crosses the plane Y zero, as (x, z).
	pivot: tuple[float, float] = (3.0 / SCALE, 8.0 / SCALE)
	#: Lean away from the nozzle (degrees).
	angle_deg: float = 44.0


#: How the upright part leans back.
LEAN = LeanDimensions()


@dataclass(frozen=True)
class HeadDimensions:
	"""The floor head: a low moulding with a turtle's back that falls to the nozzle."""

	#: Side outline as (x, z, radius).
	outline: tuple[tuple[float, ...], ...] = _modelled(
		(-22.0, 1.6, 1.2),
		(-22.0, 8.8, 1.6),
		(-11.0, 13.2, 6.0),
		(6.5, 14.6, 6.0),
		(10.5, 6.4, 4.0),
		(8.5, 1.6, 1.5),
	)
	#: Half of the width along Y.
	half_width: float = 15.5 / SCALE
	#: Radius between the flanks and the faces round them.
	edge: float = 2.2 / SCALE
	#: Size of a cell of its mesh.
	cell: float = 0.07
	#: Height of the part line round its flanks and nose.
	line: float = 5.2 / SCALE
	#: How far above and below the line the off-white floor of its gap reaches.
	line_reach: float = 0.14
	#: How deep under the skin that floor lies.
	line_inset: float = 0.08
	#: Size of a cell of the floor's mesh.
	line_cell: float = 0.045


#: The floor head.
HEAD = HeadDimensions()

#: The family's part line, round the head and round the holes of the grille.
PART_SEAM = SeamLip(gap=0.045, edge=0.022, depth=0.14)


@dataclass(frozen=True)
class NozzleDimensions:
	"""The clear hood over the brush and the black lip along the floor."""

	#: Side outline of the hood as (x, z, radius).
	outline: tuple[tuple[float, ...], ...] = _modelled(
		(-30.0, 1.6, 0.8),
		(-27.2, 7.6, 2.4),
		(-22.4, 8.8, 1.0),
		(-22.4, 1.6, 0.4),
	)
	#: Half of the width of the hood.
	half_width: float = 15.5 / SCALE
	#: Radius between its ends and the faces round them.
	edge: float = 1.2 / SCALE
	#: Thickness of its wall.
	wall: float = 0.35 / SCALE
	#: Size of a cell of its mesh.
	cell: float = 0.05
	#: Range of the sideways part of a normal within which a face belongs to the rim round an end.
	rim: tuple[float, float] = (0.2, 0.97)
	#: Side outline of the lip as (x, z, radius).
	lip_outline: tuple[tuple[float, ...], ...] = _modelled(
		(-30.4, 0.15, 0.6),
		(-30.4, 2.1, 0.7),
		(-28.2, 2.1, 0.7),
		(-28.2, 0.15, 0.6),
	)
	#: Half of the width of the lip.
	lip_half_width: float = 15.7 / SCALE
	#: Radius at the ends of the lip.
	lip_edge: float = 0.6 / SCALE


#: The nozzle.
NOZZLE = NozzleDimensions()


@dataclass(frozen=True)
class BrushDimensions:
	"""The brush roller under the hood: a core with rows of short tufts that wind round it."""

	#: Middle of the roller as (x, z).
	middle: tuple[float, float] = (-25.5 / SCALE, 3.4 / SCALE)
	#: Half of its length along Y.
	half_length: float = 14.4 / SCALE
	#: Radius of the core.
	core_radius: float = 1.7 / SCALE
	#: Where a tuft starts and ends, out from the axis.
	tuft_span: tuple[float, float] = _span(1.4, 2.9)
	#: Radius of a tuft.
	tuft_radius: float = 0.42 / SCALE
	#: Number of rows that wind round the core.
	rows: int = 3
	#: Turns that each row makes over the length.
	turns: float = 1.25
	#: Tufts in one row.
	tufts: int = 34
	#: Segments round a tuft.
	tuft_segments: int = 8
	#: Radius of the discs that hold the roller at its ends.
	disc_radius: float = 2.3 / SCALE
	#: Where a disc starts and ends, out from the middle of the machine. Both lie within the hood.
	disc_span: tuple[float, float] = _span(14.4, 15.0)
	#: Edge radius of a disc.
	disc_edge: float = 0.2 / SCALE


#: The brush roller.
BRUSH = BrushDimensions()


@dataclass(frozen=True)
class WheelDimensions:
	"""The two wheels and the stubs of their axle."""

	#: Middle of the near wheel as (x, y, z). The far one mirrors it.
	middle: tuple[float, float, float] = (4.0 / SCALE, -17.0 / SCALE, 5.7 / SCALE)
	#: Radius of the tyre.
	radius: float = 5.7 / SCALE
	#: Width of the tyre.
	width: float = 2.6 / SCALE
	#: Radius of the disc.
	disc_radius: float = 3.5 / SCALE
	#: Roundness of the tyre's shoulders.
	roundness: float = 0.7
	#: Grooves round the tread.
	grooves: int = 2
	#: Radius of the axle between head and wheel.
	axle_radius: float = 1.1 / SCALE
	#: Where the axle starts and ends, out from the middle of the machine.
	axle_span: tuple[float, float] = _span(14.5, 16.4)
	#: Edge radius of the axle.
	axle_edge: float = 0.2 / SCALE


#: The wheels.
WHEELS = WheelDimensions()


@dataclass(frozen=True)
class UprightDimensions:
	"""The upright moulding with the recesses that the tanks sit in and the fine dark line round them."""

	#: Side outline as (a, h, radius). Its front comes forward round the dirty water tank and steps back above it.
	outline: tuple[tuple[float, ...], ...] = _modelled(
		(-11.5, 6.0, 1.4),
		(-11.5, 21.2, 0.7),
		(-7.6, 21.4, 0.7),
		(-7.6, 37.6, 2.5),
		(-4.6, 40.2, 3.0),
		(2.4, 40.2, 3.5),
		(4.4, 6.0, 2.0),
	)
	#: Half of the width.
	half_width: float = 10.0 / SCALE
	#: Radius between the flanks and the faces round them.
	edge: float = 2.0 / SCALE
	#: Width of the gap between a tank and the walls of its recess.
	gap: float = 0.5 / SCALE
	#: Rolled edge of a recess.
	recess_edge: float = 0.13
	#: Size of a cell of its mesh.
	cell: float = 0.05
	#: The dark floor of the gap: its near and far face, out from the middle of the machine.
	line_span: tuple[float, float] = _span(8.2, 9.5)
	#: How far it starts from the tank and reaches into the wall of the recess.
	line_bite: tuple[float, float] = _span(0.08, 0.12)
	#: How far inside the upright's outline it ends.
	line_inset: float = 0.2 / SCALE
	#: Edge radius of that floor.
	line_edge: float = 0.05
	#: Size of a cell of its mesh.
	line_cell: float = 0.025


#: The upright part.
UPRIGHT = UprightDimensions()


@dataclass(frozen=True)
class GrilleDimensions:
	"""The dot grille low on the near flank of the upright, where the motor sits."""

	#: Middle of the grille as (a, h).
	center: tuple[float, float] = _span(-1.7, 12.6)
	#: Distance between holes.
	pitch: float = 1.6 / SCALE
	#: Number of holes across a and along h.
	count: tuple[int, int] = (5, 3)
	#: Radius of a hole.
	radius: float = 0.5 / SCALE
	#: Depth of the floor of a hole under the skin.
	floor: float = 0.09


#: The grille.
GRILLE = GrilleDimensions()


@dataclass(frozen=True)
class JointDimensions:
	"""The black drum that lies between head and upright as their hinge."""

	#: Where its axis crosses the plane Y zero, as (x, z).
	axis: tuple[float, float] = _span(0.4, 15.4)
	#: Radius of the drum and of its ribs.
	radius: float = 3.6 / SCALE
	#: Radius of its ribs.
	rib_radius: float = 4.2 / SCALE
	#: Half of its length.
	half_length: float = 8.6 / SCALE
	#: Edge radius of its ends.
	end_edge: float = 1.0 / SCALE
	#: Where the middles of the ribs stand along the axis.
	ribs: tuple[float, ...] = (-5.4 / SCALE, -1.8 / SCALE, 1.8 / SCALE, 5.4 / SCALE)
	#: Width of a rib.
	rib_width: float = 1.7 / SCALE
	#: Edge radius of a rib at its crown and at its foot.
	rib_edges: tuple[float, float] = _span(0.3, 0.2)
	#: Gap between the ribs and the seat that head and upright have for the drum, and the edge radius of that seat.
	seat: tuple[float, float] = (0.09, 0.12)


#: The joint.
JOINT = JointDimensions()


@dataclass(frozen=True)
class TankDimensions:
	"""One tank: a thin shell round a rounded block."""

	#: Side outline as (a, h, radius).
	outline: tuple[tuple[float, ...], ...]
	#: Half of the width.
	half_width: float
	#: Radius between the flanks and the faces round them, at the front where the tank stands out.
	edge: float
	#: That radius within the recess, where the flank meets the line round the tank.
	seated_edge: float = 0.4 / SCALE
	#: Values of a between which the one radius turns into the other.
	seated_from: tuple[float, float] = _span(-13.6, -11.2)
	#: Thickness of the wall.
	wall: float = 0.35 / SCALE
	#: Size of a cell of its mesh.
	cell: float = 0.05


#: The clean water tank, whose top slopes down to the front and carries the cap.
CLEAN_TANK = TankDimensions(
	outline=_modelled(
		(-18.2, 21.9, 2.5), (-18.2, 28.3, 2.6), (-7.9, 35.8, 2.5), (-6.0, 35.8, 1.2), (-6.0, 21.9, 1.0)
	),
	half_width=9.6 / SCALE,
	edge=2.5 / SCALE,
)

#: The dirty water tank.
DIRTY_TANK = TankDimensions(
	outline=_modelled((-18.6, 8.4, 2.5), (-18.6, 20.1, 2.5), (-7.8, 20.1, 1.0), (-7.8, 8.4, 1.0)),
	half_width=9.7 / SCALE,
	edge=2.5 / SCALE,
)


@dataclass(frozen=True)
class GripLipDimensions:
	"""The black lip across the top of the dirty water tank and the latch on it."""

	#: Side outline of the lip as (a, h, radius).
	outline: tuple[tuple[float, ...], ...] = _modelled(
		(-19.6, 17.8, 0.6), (-19.6, 19.6, 0.8), (-17.0, 20.6, 0.5), (-17.0, 17.8, 0.5)
	)
	#: Half of its width.
	half_width: float = 6.5 / SCALE
	#: Radius at its ends.
	edge: float = 0.5 / SCALE
	#: Side outline of the latch as (a, h, radius).
	latch: tuple[tuple[float, ...], ...] = _modelled(
		(-19.4, 19.0, 0.35), (-19.4, 21.3, 0.45), (-18.3, 21.3, 0.35), (-18.3, 19.0, 0.35)
	)
	#: Half of the width of the latch.
	latch_half_width: float = 2.2 / SCALE
	#: Radius at the ends of the latch.
	latch_edge: float = 0.3 / SCALE
	#: Size of a cell of their meshes.
	cell: float = 0.04


#: The grip lip.
GRIP_LIP = GripLipDimensions()


@dataclass(frozen=True)
class MarkDimensions:
	"""The level lines and the word on the near flank of the clean water tank."""

	#: The word.
	text: str = "max"
	#: Height of its capitals.
	cap_height: float = 1.4 / SCALE
	#: Middle of the word as (a, h).
	word: tuple[float, float] = _span(-12.9, 29.0)
	#: Heights of the level lines, the first one under the word.
	heights: tuple[float, ...] = (27.3 / SCALE, 25.2 / SCALE, 23.1 / SCALE)
	#: Where the lines start along a.
	start: float = -14.6 / SCALE
	#: Lengths of the lines.
	lengths: tuple[float, ...] = (3.4 / SCALE, 2.0 / SCALE, 2.0 / SCALE)
	#: Width of a line.
	width: float = 0.3 / SCALE
	#: Longest step of a sheet before it is laid on the tank.
	step: float = 0.1


#: The marks.
MARKS = MarkDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""The orange cap on top of the clean water tank, on its black collar."""

	#: Middle of the sloping top of the tank as (a, h).
	seat: tuple[float, float] = _span(-12.75, 32.25)
	#: Direction out of that top as (a, h).
	axis: tuple[float, float] = (-0.59, 0.81)
	#: Radius of the collar.
	collar_radius: float = 4.9 / SCALE
	#: Where the collar starts and ends along the axis.
	collar_span: tuple[float, float] = _span(-1.8, 1.0)
	#: Edge radius of the collar.
	collar_edge: float = 0.45 / SCALE
	#: Radius of the cap over its ribs.
	radius: float = 4.5 / SCALE
	#: Where the cap starts and ends along the axis.
	span: tuple[float, float] = _span(0.9, 4.6)
	#: Edge radius at its top.
	edge: float = 0.8 / SCALE
	#: Edge radius at its foot.
	foot_edge: float = 0.2 / SCALE
	#: Number of ribs.
	ribs: int = 20
	#: Depth of a hollow between two ribs.
	rib_depth: float = 0.35 / SCALE
	#: Segments of one rib round the cap.
	rib_segments: int = 10


#: The cap.
CAP = CapDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""The bow of tube at the top, its black grip and the trigger under it."""

	#: a of the legs and the bar.
	line: float = -1.6 / SCALE
	#: How far each leg stands from the middle.
	half_span: float = 8.0 / SCALE
	#: h where the legs start inside the upright and h of the bar.
	heights: tuple[float, float] = _span(37.0, 58.0)
	#: Radius of the two bends.
	bend: float = 2.0 / SCALE
	#: Radius of the tube.
	radius: float = 1.3 / SCALE
	#: Longest step between two stations of the tube.
	spacing: float = 0.15
	#: Radius of the sleeves where the legs enter the upright.
	ferrule_radius: float = 1.7 / SCALE
	#: h where a sleeve starts and ends.
	ferrule_span: tuple[float, float] = _span(39.0, 41.6)
	#: Edge radius of a sleeve.
	ferrule_edge: float = 0.45 / SCALE
	#: Half of the length of the grip.
	grip_half_length: float = 5.9 / SCALE
	#: Radius of the grip.
	grip_radius: float = 2.1 / SCALE
	#: Side outline of the trigger as (a, h, radius).
	trigger: tuple[tuple[float, ...], ...] = _modelled(
		(-3.8, 56.4, 0.6), (0.2, 56.4, 0.6), (-0.6, 53.8, 1.1), (-3.0, 53.0, 0.8)
	)
	#: Half of the width of the trigger.
	trigger_half_width: float = 1.6 / SCALE
	#: Edge radius of the trigger.
	trigger_edge: float = 0.5 / SCALE
	#: Size of a cell of its mesh.
	trigger_cell: float = 0.055


#: The handle.
HANDLE = HandleDimensions()

#: The shots of the cleaner.
CARPET_CLEANER_SHOTS = MappingProxyType(
	{
		"hero": Shot(
			rig="large",
			azimuth_deg=34.0,
			elevation_deg=17.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1496),
			# The flanks turned to the camera are lifted, and the lift from the left is eased so that the flat top
			# of the floor head keeps its tone.
			panel_gains=(("right-lift", 2.7), ("left-lift", 0.45)),
		),
	}
)
