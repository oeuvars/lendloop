"""Dimensions and camera shots of the corded jigsaw.

Units are cm. The sole of the shoe lies on Z zero and the blade moves on the Z
axis, so the plunger stands at X 0, Y 0. The nose points toward -X, the lead
leaves toward +X and the flank with the plate and the grille faces -Y.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from fittings.types import LeadRun, ShoeSpec, TriggerSpec
from geometry.types import Corner, SeamLip
from shared_types import Fit, Shot

from .types import Teeth


@dataclass(frozen=True)
class BodyDimensions:
	"""The box of the off-white moulding, seen from the side and from above."""

	#: Front of the nose along X.
	nose: float = -3.1
	#: Rear end along X.
	rear: float = 16.1
	#: Half of the width along Y.
	half_width: float = 3.3
	#: Corner radius in plan.
	corner: float = 1.5
	#: Height of the underside.
	bottom: float = 1.35
	#: Height of the flat of the top.
	top: float = 7.85
	#: Where the underside steps up toward the nose.
	chin_x: float = 2.3
	#: Height of the underside of the chin.
	chin_z: float = 3.55
	#: Radius of the inner corner of the chin.
	chin_inner: float = 0.5
	#: Radius of the outer corner of the chin.
	chin_outer: float = 0.25
	#: Edge radius between the flanks and the underside, and at the underside's ends.
	under_edge: float = 0.2
	#: Edge radius between the flanks and the top, and at the top's ends.
	top_edge: float = 0.5
	#: Heights between which the one edge radius runs into the other.
	edge_blend: tuple[float, float] = (4.2, 7.3)
	#: How far the side outline runs past both ends, so that the plan alone makes the end faces.
	overrun: float = 1.0


#: The box of the body.
BODY = BodyDimensions()


@dataclass(frozen=True)
class LoopDimensions:
	"""The hand loop, a suitcase handle that stands on the top of the box."""

	#: Height of the top of the loop.
	top: float = 14.8
	#: Front and rear of the loop along X, set back from both ends of the box.
	span: tuple[float, float] = (-1.9, 14.9)
	#: Radius of its front upper corner.
	front_radius: float = 2.6
	#: Radius of its rear upper corner, which the hole follows concentrically.
	rear_radius: float = 6.0
	#: Front and rear of the hole for the hand.
	hole_span: tuple[float, float] = (1.8, 12.1)
	#: Height of the top of the hole.
	hole_top: float = 12.0
	#: Radius of the front and of the rear upper corner of the hole.
	hole_radii: tuple[float, float] = (1.3, 3.2)
	#: Height at which the hole ends, inside the box.
	hole_bottom: float = 5.4
	#: Height of the front and of the rear foot of the loop. Both lie in the box, further from its
	#: faces than the fillet reaches.
	feet: tuple[float, float] = (5.2, 2.6)
	#: Corner radius of everything that is buried.
	buried: float = 0.3
	#: Width along Y.
	width: float = 3.3
	#: Radius that rolls both long edges.
	roll: float = 1.2
	#: Fillet where the loop grows out of the box.
	fillet: float = 0.9


#: The hand loop.
LOOP = LoopDimensions()


@dataclass(frozen=True)
class PadDimensions:
	"""The black grip pad let into the top of the loop, as it is seen from the side."""

	#: Region of the pad as (x, z, corner radius). What of the moulding lies inside it is black.
	region: tuple[Corner, ...] = (
		(1.3, 13.7, 1.0),
		(11.0, 13.3, 1.0),
		(11.4, 16.0, 0.3),
		(0.9, 16.0, 0.3),
	)


#: The grip pad.
PAD = PadDimensions()


@dataclass(frozen=True)
class MouldingSettings:
	"""How the moulding is meshed and parted."""

	#: Size of a cell of the mesh.
	cell: float = 0.065
	#: Width of the groove between the halves and round the pad.
	gap: float = 0.045
	#: Edge radius of the skin at a groove.
	edge: float = 0.02
	#: Depth of the wall of a groove.
	depth: float = 0.14
	#: How far under the skin the core lies that is seen at the bottom of a groove.
	core_inset: float = 0.12
	#: Size of a cell of the core.
	core_cell: float = 0.09
	#: How deep under the near flank the core is left out, inside the flat that the window and the holes are
	#: cut from. It is more than the deepest of them.
	core_relief: float = 0.6
	#: How far the field is sampled beyond the body.
	clearance: float = 0.1


#: Meshing and grooves.
MOULDING = MouldingSettings()

#: The seam of the part line and of the gap round the pad.
SEAM = SeamLip(gap=MOULDING.gap, edge=MOULDING.edge, depth=MOULDING.depth)


@dataclass(frozen=True)
class PlateDimensions:
	"""The black plate on the flank, which holds two spare blades."""

	#: Left end along X.
	left: float = -0.75
	#: Width along X.
	width: float = 9.9
	#: Height.
	height: float = 2.84
	#: Corner radius.
	corner: float = 0.22
	#: How far the face stands proud of the flank.
	proud: float = 0.02
	#: Thickness of the plate.
	thickness: float = 0.32
	#: Edge radius of the face.
	edge: float = 0.03
	#: Gap between the plate and the window in the body.
	groove: float = 0.045
	#: Radius of the edge of the window.
	window_edge: float = 0.025
	#: Radius of the edge of the back of the plate.
	back_edge: float = 0.01
	#: Left end of both recesses for the spare blades.
	recess_left: float = 1.05
	#: Length and height of a recess.
	recess: tuple[float, float] = (7.9, 1.16)
	#: Height of the middle of each recess above the middle of the plate, the upper one first.
	recess_rise: tuple[float, float] = (0.66, -0.66)
	#: Corner radius of a recess.
	recess_corner: float = 0.12
	#: Depth of a recess.
	recess_depth: float = 0.2
	#: Radius of the lip of a recess.
	recess_lip: float = 0.02
	#: How far the face of a spare blade lies below the face of the plate.
	blade_sink: float = 0.04
	#: Left edge of the labels.
	label_left: float = -0.5
	#: Cap height of the labels.
	label_height: float = 0.34
	#: The word beside each recess, the upper one first.
	labels: tuple[str, str] = ("wood", "metal")


#: The plate.
PLATE = PlateDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""The rating printed under the grille, its left edge on the left edge of the holes."""

	#: What is printed.
	text: str = "230 V  600 W"
	#: Cap height.
	cap_height: float = 0.42
	#: Height of the middle of the capitals.
	height: float = 2.55


#: The rating.
RATING = RatingDimensions()


@dataclass(frozen=True)
class BladeDimensions:
	"""The body that all blades share. s runs from the end of the shank to the tip and t across.

	The back lies at half the shank's width in t and the teeth on the other side.
	"""

	#: Length from the end of the shank to the tip.
	length: float = 7.7
	#: Width at the shank.
	shank_width: float = 1.0
	#: Width at the tip.
	tip_width: float = 0.72
	#: Thickness.
	thickness: float = 0.13
	#: Where the two lugs of the T shank start and end.
	lugs: tuple[float, float] = (0.3, 0.55)
	#: Half of the width of the tang beyond the lugs and of the neck below them.
	shank_halves: tuple[float, float] = (0.22, 0.24)
	#: Where the neck opens into the blade.
	shoulder: float = 0.95
	#: Where the teeth start, and the blade begins to narrow.
	teeth_start: float = 1.5
	#: Length of the slanted tip beyond the last tooth.
	tip: float = 0.4
	#: Width of the ground strip above the gullets.
	bevel: float = 0.36
	#: Share of the thickness that is left at the gullets and in the teeth.
	ground: float = 0.5


#: The blades.
BLADE = BladeDimensions()

#: Teeth of the wood blade.
WOOD_TEETH = Teeth(pitch=0.4, depth=0.16, face=0.14)

#: Teeth of the metal blade.
METAL_TEETH = Teeth(pitch=0.12, depth=0.05, face=0.18)


@dataclass(frozen=True)
class MountedBlade:
	"""The wood blade in the clamp, in the plane Y 0 with its teeth toward -X."""

	#: Height of the tip below the sole of the shoe.
	tip_z: float = -5.4


#: The mounted blade.
MOUNTED = MountedBlade()


@dataclass(frozen=True)
class PlungerDimensions:
	"""Collar, rod and clamp on the Z axis under the chin."""

	#: Radius of the black collar under the chin.
	collar_radius: float = 1.15
	#: Height of the collar below the chin.
	collar_height: float = 0.3
	#: How far the collar runs into the chin.
	collar_root: float = 0.06
	#: Edge radius of the collar.
	collar_edge: float = 0.07
	#: Radius of the steel rod.
	rod_radius: float = 0.42
	#: How far the rod runs into the clamp.
	rod_root: float = 0.2
	#: Radius of the clamp.
	clamp_radius: float = 0.92
	#: Lower and upper end of the clamp. Higher than the drawing's, or the roller would run into it.
	clamp_span: tuple[float, float] = (1.5, 2.85)
	#: Width and height of the chamfer at each end of the clamp.
	chamfer: float = 0.19
	#: Edge radius of the chamfers and grooves.
	edge: float = 0.03
	#: Lower and upper end of the knurled band.
	knurl_span: tuple[float, float] = (1.94, 2.41)
	#: Gap between the band and the plain rings on both sides of it.
	groove: float = 0.045
	#: Radius of the core that shows in those gaps.
	core_radius: float = 0.8
	#: Teeth round the knurled band.
	knurl_teeth: int = 40
	#: Depth of a tooth of the band.
	knurl_depth: float = 0.055


#: The plunger and its clamp.
PLUNGER = PlungerDimensions()


@dataclass(frozen=True)
class GuideDimensions:
	"""The steel roller behind the blade and the black arm that holds it."""

	#: Radius of the roller.
	radius: float = 0.5
	#: Width of the roller across.
	width: float = 0.8
	#: Edge radius of the roller.
	edge: float = 0.07
	#: Height of the axle. The roller touches the back of the blade.
	height: float = 0.9
	#: Radius of the axle.
	axle_radius: float = 0.15
	#: Half of the length of the axle.
	axle_reach: float = 0.73
	#: Edge radius of the ends of the axle.
	axle_edge: float = 0.05
	#: Inner and outer face of each cheek of the arm, from the middle.
	cheek: tuple[float, float] = (0.44, 0.66)
	#: Half of the height of the arm, which is also the radius of its round end.
	half_height: float = 0.3
	#: Where the arm ends inside the waist.
	rear: float = 3.0
	#: Where the block between the two cheeks starts, behind the roller.
	bridge_front: float = 1.63
	#: Edge radius of the arm.
	arm_edge: float = 0.05


#: The roller guide.
GUIDE = GuideDimensions()


#: The trigger. Its front is far enough back that the hero sees past it at the front post.
TRIGGER = TriggerSpec(front=4.1, rear=7.7, underside=LOOP.hole_top, hang=1.485, width=1.9)


@dataclass(frozen=True)
class GrilleDimensions:
	"""The grid of round holes on the flank."""

	#: Holes across.
	columns: int = 8
	#: Rows of holes.
	rows: int = 5
	#: Distance between hole centres.
	pitch: float = 0.5
	#: Radius of a hole.
	radius: float = 0.14
	#: Radius of the rounded rim.
	lip: float = 0.035
	#: Depth of a hole.
	depth: float = 0.45
	#: Segments around a hole.
	segments: int = 48
	#: Middle of the first column along X.
	first_column: float = 10.24


#: The grille.
GRILLE = GrilleDimensions()


@dataclass(frozen=True)
class FlankLayout:
	"""Places the plate and the grille on one line."""

	#: Height of the shared centre line.
	center_z: float = 5.6
	#: Flat face taken out of the mesh round the plate and the grille, to be filled again.
	margin: float = 0.35


#: Layout of the flank.
FLANK = FlankLayout()


@dataclass(frozen=True)
class ShoeDimensions:
	"""The shoe, a pressed sheet of aluminium with a wall round three sides and two curled tongues."""

	#: Front end along X.
	front: float = -5.6
	#: Rear end along X.
	rear: float = 12.2
	#: Half of the width along Y.
	half_width: float = 4.1
	#: Thickness of the sheet.
	thickness: float = 0.32
	#: Corner radius in plan.
	corner: float = 0.9
	#: Radius that eases the cut edges of the sheet.
	edge: float = 0.07
	#: Outer radius of the bend where the sheet turns up.
	bend: float = 0.45
	#: How high the walls stand over the sole.
	wall: float = 0.75
	#: Radius that rounds both edges of the top of a wall.
	crown: float = 0.14
	#: How far behind the front end the tongues begin to curl up.
	curl: float = 2.0
	#: How far the front end rises above the sole.
	lift: float = 0.8
	#: Power of the curve of the curl. Above two it leaves the flat without a kink in its curvature.
	curve: float = 2.5
	#: Room round the slot that only the sole comes into.
	slot_clearance: float = 0.5
	#: Length over which a side wall sinks into the curl, from where a front corner begins.
	runout: float = 1.8
	#: Where the slot for the blade ends.
	slot_end: float = 1.2
	#: Width of the slot, whose end is round.
	slot_width: float = 0.85
	#: Radius of the two outer corners of the slot.
	slot_corner: float = 0.4
	#: Size of a cell of its mesh.
	cell: float = 0.035
	#: Distance from the middle of the slot to the first and the last tick.
	scale_span: tuple[float, float] = (1.0, 3.25)
	#: Distance between ticks.
	scale_step: float = 0.25
	#: Width of a tick.
	tick_width: float = 0.045
	#: Length of a plain tick, of one at a half and of one at a whole centimetre.
	tick_lengths: tuple[float, float, float] = (0.3, 0.45, 0.65)
	#: Distance from the end of the curl to the start of every tick.
	tick_setback: float = 0.1


#: The shoe.
SHOE = ShoeDimensions()

#: The sheet of the shoe, whose slot is open at the front between two tongues.
SHOE_SHEET = ShoeSpec(
	front=SHOE.front,
	rear=SHOE.rear,
	sides=(-SHOE.half_width, SHOE.half_width),
	thickness=SHOE.thickness,
	corner=SHOE.corner,
	edge=SHOE.edge,
	bend=SHOE.bend,
	wall=SHOE.wall,
	crown=SHOE.crown,
	curl=SHOE.curl,
	lift=SHOE.lift,
	curve=SHOE.curve,
	runout=SHOE.runout,
	cell=SHOE.cell,
	clearance=(
		(float("-inf"), -SHOE.slot_width / 2 - SHOE.slot_clearance),
		(SHOE.slot_end + SHOE.slot_clearance, SHOE.slot_width / 2 + SHOE.slot_clearance),
	),
	notch=(
		(SHOE.front, SHOE.slot_width / 2, SHOE.slot_corner),
		(SHOE.slot_end, SHOE.slot_width / 2, SHOE.slot_width / 2),
		(SHOE.slot_end, -SHOE.slot_width / 2, SHOE.slot_width / 2),
		(SHOE.front, -SHOE.slot_width / 2, SHOE.slot_corner),
	),
)


@dataclass(frozen=True)
class WaistDimensions:
	"""The black block that carries the body above the shoe."""

	#: Front and rear along X.
	span: tuple[float, float] = (2.75, 11.4)
	#: Half of the width along Y.
	half_width: float = 2.3
	#: Corner radius in plan.
	corner: float = 0.6
	#: Edge radius of both ends.
	edge: float = 0.03
	#: How far the block runs into the body.
	sink: float = 0.1


#: The waist.
WAIST = WaistDimensions()

#: The way of the mains lead: out of the rear end, round and back under the tool.
LEAD_RUN = LeadRun(
	exit=(BODY.rear, 0.0, 3.6),
	exit_heading=(1.0, 0.0, 0.0),
	through=((22.0, 0.0, -1.0),),
	plug=(17.6, 0.0, -5.6),
	plug_heading=(-1.0, 0.0, 0.0),
)

#: Camera setups of the jigsaw, by shot name.
JIGSAW_SHOTS = MappingProxyType(
	{
		# The flank with the plate leads, with the nose and the blade on the left.
		"hero": Shot(
			azimuth_deg=32.0,
			elevation_deg=20.0,
			roll_deg=0.0,
			focal_mm=150.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1354),
			# The light of box shaped tools, which needs no gains or links here.
			rig_azimuth_deg=-32.0,
			rig="box",
		),
	}
)
