"""Dimensions and camera shots of the battery circular saw.

The model is built at 1 to 1.5, so that a saw with a 165 mm blade fits the lights of
the studio. Measures are written as the real saw's in cm over SCALE. The few that are
about the picture alone, the cells of the meshes and the seams, are cm of the model.

The sole of the shoe lies on Z zero, the nose points toward -X and the blade, which a
battery saw of this size carries on its left, faces the camera on -Y.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from fittings.types import BatterySpec, ShoeSpec, TriggerSpec
from geometry.types import Corner, SeamLip
from shared_types import Fit, Shot


#: Real centimetres to one centimetre of the model.
SCALE = 1.5


@dataclass(frozen=True)
class ArborDimensions:
	"""The axis of the blade, about which the blade, its flange and the guards are built."""

	#: Position along X.
	x: float = 0.0
	#: Middle of the thickness of the blade along Y.
	y: float = -2.8 / SCALE
	#: Height above the sole.
	z: float = 3.2 / SCALE
	#: Radius of the black boss that carries the blade from the drum, behind it.
	boss_radius: float = 1.6 / SCALE
	#: Where the boss ends inside the drum, along Y.
	boss_far: float = -0.45 / SCALE
	#: Radius of the black core that closes the gap between the blade guard and the drum.
	core_radius: float = 3.0 / SCALE
	#: Both ends of that core along Y, inside the guard's wall and inside the drum.
	core_span: tuple[float, float] = (-1.05 / SCALE, -0.45 / SCALE)
	#: Edge radius of the boss and the core, which are all but hidden.
	edge: float = 0.1 / SCALE
	#: Radius of the flange that clamps the blade.
	flange_radius: float = 2.1 / SCALE
	#: Thickness of the flange.
	flange_thickness: float = 0.35 / SCALE
	#: Edge radius of its rim.
	flange_edge: float = 0.14 / SCALE
	#: Radius of the dish in the face of the flange, in which the washer lies.
	dish_radius: float = 1.3 / SCALE
	#: Depth of that dish.
	dish_depth: float = 0.14 / SCALE
	#: Radius of the washer under the bolt.
	washer_radius: float = 1.05 / SCALE
	#: Thickness of the washer.
	washer_thickness: float = 0.26 / SCALE
	#: Distance from the middle of the bolt's head to each of its corners.
	bolt_reach: float = 0.72 / SCALE
	#: Height of the head above the washer.
	bolt_height: float = 0.42 / SCALE
	#: Radius of each corner of the head seen from the front.
	bolt_corner: float = 0.1 / SCALE
	#: Edge radius of the head.
	bolt_edge: float = 0.07 / SCALE
	#: Corners of the head.
	bolt_corners: int = 6
	#: Turn of the head, so that no corner stands upright (degrees).
	bolt_turn_deg: float = 14.0


#: The axis of the blade.
ARBOR = ArborDimensions()


@dataclass(frozen=True)
class BladeDimensions:
	"""The saw blade, a very flat cone round its flange with teeth that hook the way it turns.

	Angles count about the axis from X toward Z. The blade turns toward falling angles,
	clockwise as the camera sees it, so that the teeth run to the nose at the bottom.
	"""

	#: Radius over the tips of the teeth.
	radius: float = 8.25 / SCALE
	#: Thickness of the plate.
	thickness: float = 0.2 / SCALE
	#: Number of teeth.
	teeth: int = 24
	#: Angle of the tip of the first tooth (degrees).
	phase_deg: float = 8.0
	#: Radius where the face begins to fall toward the rim.
	flat_radius: float = 2.3 / SCALE
	#: Fall of the face from there to the rim (degrees).
	dish_deg: float = 2.6
	#: One tooth with its gullet from its own tip to the next one's, as (behind, below, fillet). behind is the
	#: length along the rim from the tip against the turn of the blade, below is the depth under the radius.
	tooth: tuple[tuple[float, float, float], ...] = (
		(0.07 / SCALE, 0.07 / SCALE, 0.01 / SCALE),
		(0.72 / SCALE, 0.14 / SCALE, 0.2 / SCALE),
		(1.3 / SCALE, 0.52 / SCALE, 0.5 / SCALE),
		(1.66 / SCALE, 1.3 / SCALE, 0.4 / SCALE),
		(2.08 / SCALE, 1.56 / SCALE, 0.36 / SCALE),
		(2.53 / SCALE, 1.22 / SCALE, 0.3 / SCALE),
	)
	#: The carbide tip that is brazed on each tooth, as (behind, below, fillet). It stands a little over the steel.
	carbide: tuple[tuple[float, float, float], ...] = (
		(0.0, 0.0, 0.03 / SCALE),
		(0.71 / SCALE, 0.085 / SCALE, 0.07 / SCALE),
		(0.65 / SCALE, 0.49 / SCALE, 0.12 / SCALE),
		(0.22 / SCALE, 0.71 / SCALE, 0.045 / SCALE),
	)
	#: Thickness of a carbide tip.
	carbide_thickness: float = 0.34 / SCALE
	#: Edge radius of a carbide tip.
	carbide_edge: float = 0.012
	#: Lean of the face of a carbide tip toward the sky, which a ground tip has and which lights it.
	carbide_lean: float = 0.08
	#: How far the shading of the face leans up and down on the way round, which lays the two bright and the
	#: two dim wedges of a ground blade over the cone.
	fan_lean: float = 0.085
	#: Angle of the middle of a bright wedge, the other lies opposite (degrees).
	fan_deg: float = 242.0
	#: Width over which the wedges come in beyond the flange.
	fan_ramp: float = 1.0 / SCALE
	#: Teeth behind whose gullet a slot runs in from the rim.
	slot_teeth: tuple[int, ...] = (0, 6, 12, 18)
	#: Length along the rim from the tooth's tip to the middle of a slot.
	slot_behind: float = 2.08 / SCALE
	#: Half of the width of a slot.
	slot_half: float = 0.087 / SCALE
	#: Radius of the round end of a slot.
	eye_radius: float = 0.25 / SCALE
	#: Distance of the middle of that end from the axis.
	eye_reach: float = 6.02 / SCALE
	#: Segments round that end.
	eye_segments: int = 40
	#: Inner radius and width of the thin ring line.
	line: tuple[float, float] = (4.55 / SCALE, 0.06 / SCALE)
	#: Segments round the line and round the rings that carry the cone.
	segments: int = 240
	#: Radii of the rings of points that carry the cone across the face.
	rings: tuple[float, ...] = (
		2.3 / SCALE, 2.36 / SCALE, 3.0 / SCALE, 3.8 / SCALE, 4.6 / SCALE, 5.3 / SCALE, 6.0 / SCALE, 6.45 / SCALE,
	)
	#: Room a point of a ring keeps from the slots and the outline.
	ring_room: float = 0.06
	#: Distance under which two points of the flat outline are one, and past the flat within which a point is on it.
	merge: float = 1e-6


#: The blade.
BLADE = BladeDimensions()


@dataclass(frozen=True)
class GuardDimensions:
	"""The upper blade guard, half a drum about the axis of the blade, hollow from below."""

	#: Radius about the axis.
	radius: float = 9.4 / SCALE
	#: Near and far face along Y. The near one is the face inside the step.
	span: tuple[float, float] = (-4.2 / SCALE, -0.9 / SCALE)
	#: Height of the level cut that ends it below.
	cut_z: float = 5.3 / SCALE
	#: Thickness of its wall.
	wall: float = 0.35 / SCALE
	#: Edge radius round the arc on both faces.
	edge: float = 0.9 / SCALE
	#: Edge radius of the outer edges of the level cut.
	cut_edge: float = 0.18 / SCALE
	#: Edge radius of the inner edges of the level cut.
	rim_edge: float = 0.14 / SCALE
	#: Depth of the step that runs along the rim of the near face.
	step: float = 0.12 / SCALE
	#: Distance of the step from the arc.
	step_inset: float = 1.0 / SCALE
	#: Width over which the step falls.
	step_ramp: float = 0.2 / SCALE
	#: Size of a cell of its mesh.
	cell: float = 0.045
	#: Angles of the three screws on the face, about the axis from X toward Z (degrees).
	screw_angles_deg: tuple[float, ...] = (35.0, 90.0, 145.0)
	#: Distance of the screws from the axis.
	screw_reach: float = 8.0 / SCALE
	#: Radius of the head of a screw.
	screw_radius: float = 0.3 / SCALE
	#: The size printed on the face.
	label: str = "165 mm"
	#: Cap height of the print.
	label_height: float = 0.9 / SCALE
	#: Height of the middle of the print.
	label_z: float = 9.3 / SCALE
	#: Radius of the arc about the axis that shows the turn of the blade.
	arc_radius: float = 4.8 / SCALE
	#: Angles where the arc starts and ends. It runs the way the blade turns, toward falling angles (degrees).
	arc_span_deg: tuple[float, float] = (112.0, 74.0)
	#: Width of the line of the arc.
	arc_width: float = 0.11 / SCALE
	#: Length and width of its arrow head.
	arrow: tuple[float, float] = (0.55 / SCALE, 0.42 / SCALE)
	#: Segments of the arc.
	arc_segments: int = 48


#: The blade guard.
GUARD = GuardDimensions()


@dataclass(frozen=True)
class DrumDimensions:
	"""The motor drum, which lies across the saw."""

	#: Middle of its axis as (x, z).
	center: tuple[float, float] = (1.2 / SCALE, 6.8 / SCALE)
	#: Radius.
	radius: float = 4.6 / SCALE
	#: Near and far end along Y.
	span: tuple[float, float] = (-0.6 / SCALE, 9.2 / SCALE)
	#: Edge radius of the near end and of the far end, which is rounder.
	edges: tuple[float, float] = (0.9 / SCALE, 1.5 / SCALE)
	#: Positions along Y between which the one radius runs into the other.
	edge_blend: tuple[float, float] = (2.5 / SCALE, 6.0 / SCALE)


#: The motor drum.
DRUM = DrumDimensions()


@dataclass(frozen=True)
class LoopDimensions:
	"""The hand loop, seen from the side. It grows out of the drum and ends in the foot."""

	#: Outline as (x, z, corner radius): up the front, along the top, down the rear and back along the underside.
	outline: tuple[Corner, ...] = (
		(0.5 / SCALE, 9.0 / SCALE, 2.0 / SCALE),
		(3.2 / SCALE, 15.2 / SCALE, 3.6 / SCALE),
		(18.8 / SCALE, 14.4 / SCALE, 3.2 / SCALE),
		(21.35 / SCALE, 5.6 / SCALE, 0.9 / SCALE),
		(14.0 / SCALE, 5.4 / SCALE, 2.0 / SCALE),
		(11.6 / SCALE, 4.35 / SCALE, 5.0 / SCALE),
		(1.6 / SCALE, 2.6 / SCALE, 1.0 / SCALE),
	)
	#: The hole for the hand, as (x, z, corner radius).
	hole: tuple[Corner, ...] = (
		(7.8 / SCALE, 12.0 / SCALE, 1.4 / SCALE),
		(16.2 / SCALE, 11.5 / SCALE, 1.8 / SCALE),
		(17.2 / SCALE, 6.8 / SCALE, 1.3 / SCALE),
		(9.6 / SCALE, 6.8 / SCALE, 1.3 / SCALE),
	)
	#: Near and far flank along Y.
	span: tuple[float, float] = (0.4 / SCALE, 3.8 / SCALE)
	#: Radius that rolls both long edges, so that the bar of the loop is a round grip.
	roll: float = 1.25 / SCALE


#: The hand loop.
LOOP = LoopDimensions()


@dataclass(frozen=True)
class FootDimensions:
	"""The plate of the moulding under which the battery hangs."""

	#: Front and rear along X.
	span_x: tuple[float, float] = (12.0 / SCALE, 21.2 / SCALE)
	#: Near and far side along Y.
	span_y: tuple[float, float] = (-0.8 / SCALE, 5.0 / SCALE)
	#: Underside and top.
	span_z: tuple[float, float] = (5.0 / SCALE, 6.4 / SCALE)
	#: Corner radius seen from above.
	corner: float = 1.0 / SCALE
	#: Edge radius.
	edge: float = 0.55 / SCALE


#: The foot.
FOOT = FootDimensions()


@dataclass(frozen=True)
class BossDimensions:
	"""The round boss of the moulding into which the front knob is screwed."""

	#: Start of its axis, inside the drum, as (x, y, z).
	start: tuple[float, float, float] = (-1.6 / SCALE, 2.6 / SCALE, 7.0 / SCALE)
	#: End of its axis, where the neck of the knob comes out.
	end: tuple[float, float, float] = (-4.5 / SCALE, 2.6 / SCALE, 8.9 / SCALE)
	#: Radius.
	radius: float = 1.55 / SCALE
	#: Edge radius of its end.
	edge: float = 0.35 / SCALE


#: The boss.
BOSS = BossDimensions()


@dataclass(frozen=True)
class PadDimensions:
	"""The black grip pad let into the top of the loop, as it is seen from the side."""

	#: Region of the pad as (x, z, corner radius). What of the moulding lies inside it is black.
	region: tuple[Corner, ...] = (
		(9.4 / SCALE, 13.3 / SCALE, 1.3 / SCALE),
		(17.4 / SCALE, 12.85 / SCALE, 1.3 / SCALE),
		(17.9 / SCALE, 18.0 / SCALE, 0.3 / SCALE),
		(8.9 / SCALE, 18.0 / SCALE, 0.3 / SCALE),
	)


#: The grip pad.
PAD = PadDimensions()


@dataclass(frozen=True)
class MouldingSettings:
	"""How the moulding is put together, meshed and parted."""

	#: Fillet between the drum and the loop.
	drum_fillet: float = 1.8 / SCALE
	#: Fillet between the loop and the foot.
	foot_fillet: float = 1.5 / SCALE
	#: Fillet round the foot of the boss.
	boss_fillet: float = 1.1 / SCALE
	#: Position of the part line along Y, the middle of the loop.
	part_y: float = 2.1 / SCALE
	#: Size of a cell of the mesh.
	cell: float = 0.062
	#: How far under the skin the core lies that is seen at the bottom of a seam.
	core_inset: float = 0.12
	#: Size of a cell of the core.
	core_cell: float = 0.09
	#: How far the field is sampled beyond the parts.
	clearance: float = 0.1


#: Meshing and seams of the moulding.
MOULDING = MouldingSettings()

#: The seam of the part line and of the gap round the pad, as wide as the jigsaw's part line.
SEAM = SeamLip(gap=0.045, edge=0.022, depth=0.14)


@dataclass(frozen=True)
class KnobDimensions:
	"""The black front knob: a neck out of the boss and a turned head on it."""

	#: Where the neck starts, inside the boss, as (x, y, z).
	neck_start: tuple[float, float, float] = (-4.0 / SCALE, 2.6 / SCALE, 8.55 / SCALE)
	#: Direction of the axis of the neck and the head.
	heading: tuple[float, float, float] = (-0.7071, 0.0, 0.7071)
	#: Profile of the knob as (along the axis from the start of the neck, radius, fillet): a collar on the
	#: boss, a waisted neck and a flat head with a low dome.
	profile: tuple[Corner, ...] = (
		(0.0, 0.0, 0.0),
		(0.0, 1.25 / SCALE, 0.1 / SCALE),
		(1.15 / SCALE, 1.25 / SCALE, 0.18 / SCALE),
		(1.35 / SCALE, 0.9 / SCALE, 0.3 / SCALE),
		(2.6 / SCALE, 1.0 / SCALE, 0.8 / SCALE),
		(3.15 / SCALE, 2.1 / SCALE, 0.45 / SCALE),
		(4.55 / SCALE, 2.1 / SCALE, 0.55 / SCALE),
		(5.0 / SCALE, 0.0, 0.0),
	)


#: The front knob.
KNOB = KnobDimensions()


#: The drill's battery block, hung under the foot, its button on the front end.
BATTERY_BLOCK = BatterySpec(
	span_x=(12.2 / SCALE, 21.0 / SCALE),
	span_y=(-0.7 / SCALE, 4.9 / SCALE),
	span_z=(1.5 / SCALE, 5.04 / SCALE),
	upper=0.8 / SCALE,
	scale=1 / SCALE,
)

#: The orange trigger under the bar of the loop.
TRIGGER = TriggerSpec(
	front=9.1 / SCALE,
	rear=12.0 / SCALE,
	underside=11.85 / SCALE,
	hang=2.6 / SCALE,
	width=2.0 / SCALE,
	middle=MOULDING.part_y,
)


@dataclass(frozen=True)
class ArmDimensions:
	"""The cast arm that comes out of the motor drum and carries the bevel bracket."""

	#: Outline seen from the side, as (x, z, corner radius).
	outline: tuple[Corner, ...] = (
		(-1.0 / SCALE, 8.0 / SCALE, 0.55 / SCALE),
		(-4.6 / SCALE, 7.0 / SCALE, 2.0 / SCALE),
		(-8.6 / SCALE, 4.6 / SCALE, 0.9 / SCALE),
		(-8.6 / SCALE, 1.6 / SCALE, 0.7 / SCALE),
		(-5.0 / SCALE, 2.4 / SCALE, 1.5 / SCALE),
		(-1.0 / SCALE, 3.4 / SCALE, 0.55 / SCALE),
	)
	#: Near and far side along Y.
	span: tuple[float, float] = (1.2 / SCALE, 4.6 / SCALE)
	#: Edge radius.
	edge: float = 0.5 / SCALE
	#: Edge radius where it meets the moulding, which draws the seam there.
	seam_edge: float = 0.12
	#: Size of a cell of its mesh.
	cell: float = 0.055


#: The arm.
ARM = ArmDimensions()


@dataclass(frozen=True)
class BracketDimensions:
	"""The half round plate of the bevel setting across the shoe, on its foot, with its scale and lock knob.

	Places on the face count from the middle of the half circle, u toward -Y and v up.
	"""

	#: Position along X of the face that the arm meets, at the back of the plate.
	back: float = -8.6 / SCALE
	#: Thickness of the plate, toward the nose.
	thickness: float = 0.4 / SCALE
	#: Middle of the half circle as (y, z).
	center: tuple[float, float] = (2.9 / SCALE, 0.6 / SCALE)
	#: Radius.
	radius: float = 4.4 / SCALE
	#: Edge radius.
	edge: float = 0.1 / SCALE
	#: Radius of the two lower corners.
	corner: float = 0.3 / SCALE
	#: Segments of the half circle.
	segments: int = 96
	#: The curved slot as (radius of its middle, half width).
	slot: tuple[float, float] = (1.7 / SCALE, 0.24 / SCALE)
	#: Angles where the slot starts and ends, from u toward v (degrees).
	slot_span_deg: tuple[float, float] = (58.0, 154.0)
	#: Depth of the slot.
	slot_depth: float = 0.25 / SCALE
	#: Radius of the lip of the slot.
	slot_lip: float = 0.035
	#: Height of the metal strip that shows along the bottom of the slot, over its floor (cm of the model).
	strip_lift: float = 0.004
	#: Half of the width of that strip.
	strip_half: float = 0.08 / SCALE
	#: Segments of each arc of the slot and of each of its round ends.
	slot_segments: tuple[int, int] = (48, 16)
	#: The steps of the scale with the angle of each on the face (degrees). Only the two ends are numbered, as the
	#: plate is seen from the side and four numbers run into each other.
	scale: tuple[tuple[str, float], ...] = (("0", 96.0), ("", 114.0), ("", 132.0), ("45", 150.0))
	#: Marks from one number to the next.
	marks_per_step: int = 3
	#: Outer radius of the marks.
	mark_reach: float = 4.22 / SCALE
	#: Length of a mark at a number and of one between.
	mark_lengths: tuple[float, float] = (0.58 / SCALE, 0.33 / SCALE)
	#: Width of a mark.
	mark_width: float = 0.09 / SCALE
	#: Distance of the middle of the numbers from the middle of the half circle.
	number_reach: float = 3.3 / SCALE
	#: Cap height of the numbers.
	number_height: float = 0.34 / SCALE
	#: Front and rear of the foot along X.
	foot_x: tuple[float, float] = (-9.25 / SCALE, -8.35 / SCALE)
	#: Near and far end of the foot along Y.
	foot_y: tuple[float, float] = (-1.7 / SCALE, 7.5 / SCALE)
	#: Underside and top of the foot.
	foot_z: tuple[float, float] = (0.3 / SCALE, 0.95 / SCALE)
	#: Corner radius of the foot seen from above, and the radius of its edges.
	foot_round: tuple[float, float] = (0.3 / SCALE, 0.16 / SCALE)
	#: Radius of the knurled ring of the lock knob.
	knob_radius: float = 0.7 / SCALE
	#: Start and end of the knurled ring, out from the face of the plate.
	knob_span: tuple[float, float] = (0.12 / SCALE, 0.76 / SCALE)
	#: Teeth round the ring.
	knob_teeth: int = 30
	#: Depth of a tooth.
	knob_tooth: float = 0.09 / SCALE
	#: Radius and reach of the plain cap that closes the knob.
	cap: tuple[float, float] = (0.62 / SCALE, 0.88 / SCALE)
	#: Angle of the knob in its slot (degrees). Near the end at 45, or the knob would hide the whole slot.
	knob_degrees: float = 137.0
	#: Edge radius of the cap.
	cap_edge: float = 0.14 / SCALE


#: The bevel bracket.
BRACKET = BracketDimensions()


@dataclass(frozen=True)
class FenceDimensions:
	"""The rip fence: a steel bar over the walls of the shoe, its clamp and the plate at its far end.

	The scale counts from the face of the plate toward the near end.
	"""

	#: Sides of the bar along X.
	bar_x: tuple[float, float] = (-11.3 / SCALE, -9.9 / SCALE)
	#: Near and far end of the bar along Y.
	bar_y: tuple[float, float] = (-7.6 / SCALE, 12.5 / SCALE)
	#: Underside and top of the bar, the underside just over the walls of the shoe.
	bar_z: tuple[float, float] = (1.07 / SCALE, 1.42 / SCALE)
	#: Corner radius of the near end and of the far end.
	bar_corners: tuple[float, float] = (0.6 / SCALE, 0.12 / SCALE)
	#: Edge radius of the bar.
	bar_edge: float = 0.09 / SCALE
	#: Position along Y that the scale counts from.
	zero: float = 12.2 / SCALE
	#: Real centimetres from one tick to the next.
	tick_step: float = 0.5
	#: Real centimetres from one number to the next.
	number_step: int = 2
	#: Length of a tick at a half, at a whole and at a numbered centimetre.
	tick_lengths: tuple[float, float, float] = (0.24 / SCALE, 0.34 / SCALE, 0.5 / SCALE)
	#: Width of a tick.
	tick_width: float = 0.07 / SCALE
	#: Distance of the ticks from the side of the bar toward the nose.
	tick_inset: float = 0.1 / SCALE
	#: Position of the middle of the numbers along X.
	number_x: float = -10.35 / SCALE
	#: Cap height of the numbers.
	number_height: float = 0.46 / SCALE
	#: Sides of the clamp along X.
	clamp_x: tuple[float, float] = (-11.9 / SCALE, -9.3 / SCALE)
	#: Near and far side of the clamp along Y.
	clamp_y: tuple[float, float] = (5.0 / SCALE, 7.2 / SCALE)
	#: Underside and top of the clamp.
	clamp_z: tuple[float, float] = (0.3 / SCALE, 1.9 / SCALE)
	#: Corner radius of the clamp seen from above, and the radius of its edges.
	clamp_round: tuple[float, float] = (0.45 / SCALE, 0.25 / SCALE)
	#: Profile of its knob as (up from the top of the clamp, radius, fillet).
	knob: tuple[Corner, ...] = (
		(-0.1 / SCALE, 0.0, 0.0),
		(-0.1 / SCALE, 0.5 / SCALE, 0.03 / SCALE),
		(0.3 / SCALE, 0.48 / SCALE, 0.15 / SCALE),
		(0.45 / SCALE, 0.82 / SCALE, 0.15 / SCALE),
		(0.98 / SCALE, 0.74 / SCALE, 0.28 / SCALE),
		(1.05 / SCALE, 0.0, 0.0),
	)
	#: The plate seen from above, as (x, y, corner radius). Its front end turns away from the board.
	plate_plan: tuple[Corner, ...] = (
		(-3.0 / SCALE, 12.2 / SCALE, 0.15 / SCALE),
		(-11.2 / SCALE, 12.2 / SCALE, 1.2 / SCALE),
		(-12.45 / SCALE, 13.1 / SCALE, 0.15 / SCALE),
		(-12.15 / SCALE, 13.45 / SCALE, 0.15 / SCALE),
		(-11.05 / SCALE, 12.62 / SCALE, 0.8 / SCALE),
		(-3.0 / SCALE, 12.62 / SCALE, 0.15 / SCALE),
	)
	#: The plate seen from the side, as (x, z, corner radius).
	plate_side: tuple[Corner, ...] = (
		(-13.0 / SCALE, -2.4 / SCALE, 0.9 / SCALE),
		(-3.0 / SCALE, -2.4 / SCALE, 0.9 / SCALE),
		(-3.0 / SCALE, 1.46 / SCALE, 0.5 / SCALE),
		(-13.0 / SCALE, 1.46 / SCALE, 0.5 / SCALE),
	)
	#: Edge radius of the plate.
	plate_edge: float = 0.14 / SCALE
	#: Size of a cell of the mesh of the plate.
	plate_cell: float = 0.04


#: The rip fence.
FENCE = FenceDimensions()

@dataclass(frozen=True)
class ButtonDimensions:
	"""The small black button of the safety lock on the near flank of the bar."""

	#: Middle of the button seen from the side, as (x, z).
	place: tuple[float, float] = (8.3 / SCALE, 13.2 / SCALE)
	#: Radius.
	radius: float = 0.55 / SCALE
	#: How far it stands out of the flank.
	proud: float = 0.3 / SCALE
	#: How far it starts inside the flank.
	root: float = 0.25 / SCALE
	#: Edge radius of its face.
	edge: float = 0.16 / SCALE


#: The safety button.
BUTTON = ButtonDimensions()


@dataclass(frozen=True)
class LowerGuardDimensions:
	"""The black lower guard, swung back: a U round the rear teeth and a lever behind the blade guard.

	Angles count about the axis of the blade from X toward Z.
	"""

	#: Inner and outer radius about the axis. The inner one covers the gullets, whose ends would read as beads.
	radii: tuple[float, float] = (6.25 / SCALE, 8.9 / SCALE)
	#: Where the crescent starts and ends (degrees).
	span_deg: tuple[float, float] = (-42.0, 13.0)
	#: Near and far side along Y.
	sides: tuple[float, float] = (-3.3 / SCALE, -1.93 / SCALE)
	#: The room for the blade, near and far along Y.
	room: tuple[float, float] = (-3.0 / SCALE, -2.2 / SCALE)
	#: Thickness of the wall round the outside of the U.
	wall: float = 0.28 / SCALE
	#: Radius of the two ends seen from the side.
	end_round: float = 0.6 / SCALE
	#: Edge radius of the outside.
	edge: float = 0.14 / SCALE
	#: Edge radius where the room for the blade leaves the outside.
	room_edge: float = 0.11 / SCALE
	#: Angle of the lever (degrees). Turned down, so that its round end stands free below the battery.
	lever_deg: float = -9.0
	#: Where the stem of the lever starts and where its round end has its middle, from the axis.
	lever_reach: tuple[float, float] = (8.6 / SCALE, 10.45 / SCALE)
	#: Half of the width of the stem and the radius of the round end.
	lever_radii: tuple[float, float] = (0.34 / SCALE, 0.6 / SCALE)
	#: Near and far side of the lever along Y.
	lever_sides: tuple[float, float] = (-3.45 / SCALE, -3.0 / SCALE)
	#: Size of a cell of its mesh.
	cell: float = 0.04


#: The lower guard.
LOWER_GUARD = LowerGuardDimensions()


@dataclass(frozen=True)
class VentDimensions:
	"""The dot grille of the motor, round the drum where the camera sees it."""

	#: Angles of the rows about the axis of the drum from X toward Z (degrees).
	rows_deg: tuple[float, ...] = (98.0, 107.5, 117.0, 126.5)
	#: Positions of the columns along Y.
	columns: tuple[float, ...] = (4.6 / SCALE, 5.36 / SCALE, 6.12 / SCALE, 6.88 / SCALE, 7.64 / SCALE)
	#: Radius of a hole.
	radius: float = 0.21 / SCALE
	#: Depth of the floor of a hole under the skin (cm of the model), just over the core.
	floor: float = 0.108
	#: How far the floor reaches past the hole (cm of the model).
	floor_margin: float = 0.03
	#: How far from the skin of the drum a hole is cut (cm of the model).
	reach: float = 0.3
	#: Segments round a floor.
	segments: int = 40


#: The grille of the motor.
VENTS = VentDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""The speed printed on the near flank of the foot, between the loop and the gap over the battery."""

	#: What is printed.
	text: str = "5000 /min"
	#: Cap height.
	cap_height: float = 0.34 / SCALE
	#: Middle of the print seen from the side, as (x, z). The flank is flat there, between the two round edges.
	place: tuple[float, float] = (18.6 / SCALE, 5.72 / SCALE)
	#: Width of the columns the letters are cut into, so that they follow the round of the flank.
	step: float = 0.05
	#: Y outside the flank and inside it, between which the skin is looked for.
	search: tuple[float, float] = (-1.0 / SCALE, 2.0 / SCALE)
	#: Halvings that find the skin.
	bisections: int = 32
	#: Step either side of a point that gives the print its normal.
	probe: float = 0.002


#: The speed.
RATING = RatingDimensions()

#: The shoe, whose side walls sink into its curled front end. A wall closes its rear end and its slot is closed.
SHOE_SHEET = ShoeSpec(
	front=-13.0 / SCALE,
	rear=11.5 / SCALE,
	sides=(-6.4 / SCALE, 8.0 / SCALE),
	thickness=0.38 / SCALE,
	corner=1.2 / SCALE,
	edge=0.11 / SCALE,
	bend=0.65 / SCALE,
	wall=0.67 / SCALE,
	crown=0.19 / SCALE,
	curl=2.2 / SCALE,
	lift=1.0 / SCALE,
	curve=2.5,
	runout=2.6 / SCALE,
	cell=0.036,
	clearance=((-9.9 / SCALE, -4.6 / SCALE), (9.9 / SCALE, -1.4 / SCALE)),
	window=(
		(-9.4 / SCALE, -4.1 / SCALE, 0.4 / SCALE),
		(9.4 / SCALE, -4.1 / SCALE, 0.4 / SCALE),
		(9.4 / SCALE, -1.9 / SCALE, 0.4 / SCALE),
		(-9.4 / SCALE, -1.9 / SCALE, 0.4 / SCALE),
	),
)

#: Camera setups of the circular saw, by shot name.
SAW_SHOTS = MappingProxyType(
	{
		# The blade's side leads, with the nose on the left.
		"hero": Shot(
			azimuth_deg=30.0,
			elevation_deg=20.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1064),
			rig_azimuth_deg=-32.0,
			rig="box",
		),
	}
)
