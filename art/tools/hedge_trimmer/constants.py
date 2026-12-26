"""Dimensions and camera shot of the electric hedge trimmer with its lead.

The model is built at 1 to 3, so that a trimmer with a 50 cm blade and its coiled lead fits the lights
of the studio. Measures are written as the real trimmer's in cm over SCALE. The few that are about the
picture alone, the cells of the meshes and the seams, are cm of the model.

The floor is Z zero, the blade points toward -X and the camera looks from the -Y side and from above.
X counts from just behind the hand guard, Y from the middle of the tool.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner
from shared_types import Fit, Shot

#: Real centimetres to one centimetre of the model.
SCALE = 3.0


@dataclass(frozen=True)
class BladeDimensions:
	"""The two flat bars with their teeth. Each tooth is a rounded finger with a ground bevel on both edges."""

	#: Front end of the bars along X.
	nose: float = -52.0 / SCALE
	#: Where the bars end inside the housing.
	root: float = 0.5 / SCALE
	#: Half of the width of a bar between its teeth.
	half_width: float = 1.98 / SCALE
	#: Radius of the corners of the front end.
	nose_round: float = 1.2 / SCALE
	#: Under and top side of the lower bar.
	lower_span: tuple[float, float] = (4.35 / SCALE, 4.8 / SCALE)
	#: Under and top side of the upper one.
	upper_span: tuple[float, float] = (5.05 / SCALE, 5.5 / SCALE)
	#: How far the black spacer between the bars stands back from their edges between the teeth.
	spacer_inset: float = 0.16 / SCALE
	#: Where the first tooth of the upper bar begins along X.
	first_tooth: float = -49.4 / SCALE
	#: How far the teeth of the lower bar stand behind those of the upper one.
	shift: float = 1.2 / SCALE
	#: Distance from one tooth to the next.
	pitch: float = 3.8 / SCALE
	#: Teeth on each side of each bar.
	teeth: int = 12
	#: Length of a tooth of the lower bar as a share of the upper one's, so that the upper bar leads the rhythm.
	lower_teeth: float = 0.82
	#: Lean of the shading of the lower bar's flats away from the camera, so that it stands a tone darker
	#: (degrees).
	lower_lean_deg: float = 9.0
	#: Direction on the floor from the camera to the tool.
	away: tuple[float, float] = (0.743, 0.669)
	#: One tooth on the +Y side as (along X from where it begins, out from the edge of the bar, corner radius).
	tooth: tuple[tuple[float, float, float], ...] = (
		(0.0 / SCALE, 0.0, 0.45 / SCALE),
		(0.64 / SCALE, 3.05 / SCALE, 0.55 / SCALE),
		(1.91 / SCALE, 3.05 / SCALE, 0.55 / SCALE),
		(2.55 / SCALE, 0.0, 0.45 / SCALE),
	)
	#: Width of the ground bevel on a cutting edge, seen from above.
	bevel: float = 0.46 / SCALE
	#: Depth of that bevel.
	bevel_depth: float = 0.3 / SCALE
	#: Width and depth of the chamfer on every other edge.
	ease: float = 0.07 / SCALE
	#: Edge radius of the two faces of the spacer between the bars.
	spacer_edge: float = 0.07 / 4 / SCALE
	#: Share of the way toward X that the normal of an edge turns before it has the whole bevel.
	cutting: float = 0.7


#: The blade.
BLADE = BladeDimensions()


@dataclass(frozen=True)
class RailDimensions:
	"""The crowned aluminium rail over the bars, its screws and the guard at the tip."""

	#: Both ends along X.
	span: tuple[float, float] = (-49.0 / SCALE, 0.8 / SCALE)
	#: Half of its width.
	half_width: float = 1.03 / SCALE
	#: Its underside, on the upper bar.
	underside: float = 5.51 / SCALE
	#: Height of its sides, where the crown begins.
	side: float = 0.34 / SCALE
	#: Height of the middle of the crown over the underside.
	height: float = 0.75 / SCALE
	#: Radius of the lower corners of its section.
	foot: float = 0.12 / SCALE
	#: Points along the crown of its section.
	crown_steps: int = 16
	#: Edge radius of its ends.
	edge: float = 0.1 / SCALE
	#: Positions of the screws along X.
	screws: tuple[float, ...] = (-45.5 / SCALE, -36.0 / SCALE, -26.5 / SCALE, -17.0 / SCALE, -7.5 / SCALE)
	#: Radius of a screw head.
	screw_radius: float = 0.56 / SCALE
	#: Lean of the screws from upright, which the shared screw needs.
	screw_lean: float = 0.03


#: The rail.
RAIL = RailDimensions()


@dataclass(frozen=True)
class TipDimensions:
	"""The blunt black guard over the end of the bars."""

	#: Outline seen from above as (x, y, corner radius).
	outline: tuple[Corner, ...] = (
		(-53.0 / SCALE, -2.6 / SCALE, 1.9 / SCALE),
		(-49.6 / SCALE, -2.6 / SCALE, 0.5 / SCALE),
		(-49.0 / SCALE, -1.2 / SCALE, 0.4 / SCALE),
		(-49.0 / SCALE, 1.2 / SCALE, 0.4 / SCALE),
		(-49.6 / SCALE, 2.6 / SCALE, 0.5 / SCALE),
		(-53.0 / SCALE, 2.6 / SCALE, 1.9 / SCALE),
	)
	#: Under and top side.
	span: tuple[float, float] = (3.9 / SCALE, 6.4 / SCALE)
	#: Edge radius of both faces.
	edge: float = 0.45 / SCALE


#: The guard at the tip.
TIP = TipDimensions()


@dataclass(frozen=True)
class MotorDimensions:
	"""The off-white motor housing, seen from the side, and how wide it is."""

	#: Outline as (x, z, corner radius). The top is one long curve that falls to the front.
	outline: tuple[Corner, ...] = (
		(-3.0 / SCALE, 1.6 / SCALE, 1.6 / SCALE),
		(-3.0 / SCALE, 7.3 / SCALE, 3.0 / SCALE),
		(1.4 / SCALE, 12.4 / SCALE, 9.0 / SCALE),
		(8.0 / SCALE, 15.5 / SCALE, 12.0 / SCALE),
		(15.0 / SCALE, 15.4 / SCALE, 7.0 / SCALE),
		(20.0 / SCALE, 10.0 / SCALE, 5.0 / SCALE),
		(18.5 / SCALE, 0.6 / SCALE, 2.5 / SCALE),
	)
	#: Half of its width at the front.
	front_half: float = 4.7 / SCALE
	#: Half of its width from the middle on.
	half: float = 5.2 / SCALE
	#: Both ends along X of the run over which it widens.
	widening: tuple[float, float] = (-3.0 / SCALE, 8.0 / SCALE)
	#: Radius of the edges between flanks and the rest.
	edge: float = 2.3 / SCALE


#: The motor housing.
MOTOR = MotorDimensions()


@dataclass(frozen=True)
class NoseDimensions:
	"""The slot in the nose that the bars and the rail run into, with a dark gap round them."""

	#: Section of the slot as (y, z, corner radius): wide for the bars, narrow above them for the rail.
	outline: tuple[Corner, ...] = (
		(-2.27 / SCALE, 4.0 / SCALE, 0.25 / SCALE),
		(2.27 / SCALE, 4.0 / SCALE, 0.25 / SCALE),
		(2.27 / SCALE, 5.85 / SCALE, 0.25 / SCALE),
		(1.35 / SCALE, 5.85 / SCALE, 0.25 / SCALE),
		(1.35 / SCALE, 6.62 / SCALE, 0.25 / SCALE),
		(-1.35 / SCALE, 6.62 / SCALE, 0.25 / SCALE),
		(-1.35 / SCALE, 5.85 / SCALE, 0.25 / SCALE),
		(-2.27 / SCALE, 5.85 / SCALE, 0.25 / SCALE),
	)
	#: Where the slot ends along X.
	end: float = 1.2 / SCALE
	#: Radius of its lip.
	lip: float = 0.3 / SCALE
	#: Both ends along X of the black lining, the front one behind the lip.
	lining: tuple[float, float] = (-2.35 / SCALE, 1.1 / SCALE)
	#: How far the lining stands in from the walls of the slot.
	lining_inset: float = 0.012


#: The slot in the nose.
NOSE = NoseDimensions()


@dataclass(frozen=True)
class SlotDimensions:
	"""Three fine slots over the top of the motor, behind the bow."""

	#: Positions of the slots along X.
	at: tuple[float, ...] = (9.9 / SCALE, 11.4 / SCALE, 12.9 / SCALE)
	#: Half of their length across the top.
	half_length: float = 3.2 / SCALE
	#: Their width.
	width: float = 0.66 / SCALE
	#: Their depth under the skin.
	depth: float = 0.6 / SCALE
	#: Radius of their lips.
	lip: float = 0.25 / SCALE
	#: Depth under the skin at which the black floor lies.
	floor: float = 0.36 / SCALE
	#: Height above which the motor is cut.
	above: float = 9.0 / SCALE
	#: Size of a cell of the mesh of the floors.
	cell: float = 0.03
	#: Cells of empty space round the floors where they are meshed.
	room_cells: int = 4


#: The slots over the top.
SLOTS = SlotDimensions()


@dataclass(frozen=True)
class LoopDimensions:
	"""The slim hand loop behind the motor."""

	#: Outline as (x, z, corner radius).
	outline: tuple[Corner, ...] = (
		(10.0 / SCALE, 3.0 / SCALE, 1.0 / SCALE),
		(10.0 / SCALE, 13.0 / SCALE, 2.0 / SCALE),
		(18.0 / SCALE, 14.6 / SCALE, 4.0 / SCALE),
		(34.0 / SCALE, 12.6 / SCALE, 4.5 / SCALE),
		(36.4 / SCALE, 1.4 / SCALE, 4.0 / SCALE),
		(22.0 / SCALE, 0.6 / SCALE, 3.0 / SCALE),
	)
	#: The hole for the hand as (x, z, corner radius).
	hole: tuple[Corner, ...] = (
		(20.0 / SCALE, 11.1 / SCALE, 1.8 / SCALE),
		(30.0 / SCALE, 9.8 / SCALE, 2.2 / SCALE),
		(31.4 / SCALE, 4.6 / SCALE, 1.8 / SCALE),
		(20.4 / SCALE, 4.0 / SCALE, 1.8 / SCALE),
	)
	#: Half of its width.
	half: float = 2.1 / SCALE
	#: Radius of its edges.
	edge: float = 1.4 / SCALE
	#: Radius of the edges of the hole where it runs into the motor.
	hole_edge: float = 0.8 / SCALE


#: The rear loop.
LOOP = LoopDimensions()


@dataclass(frozen=True)
class MouldingSettings:
	"""How the two volumes grow into each other, and how they are meshed and parted."""

	#: Fillet between the motor and the loop.
	fillet: float = 2.0 / SCALE
	#: Size of a cell of the mesh.
	cell: float = 0.042
	#: Room round the solid.
	clearance: float = 0.2
	#: Width of the part line along the middle.
	gap: float = 0.05
	#: Radius with which the shells roll into it.
	gap_edge: float = 0.028
	#: Depth of the part line.
	gap_depth: float = 0.09


#: Meshing of the moulding.
MOULDING = MouldingSettings()


@dataclass(frozen=True)
class PadDimensions:
	"""The black grip pad round the rear bar of the loop."""

	#: What of the moulding lies inside this outline, as (x, z, corner radius), is padded.
	region: tuple[Corner, ...] = (
		(32.6 / SCALE, 2.6 / SCALE, 1.4 / SCALE),
		(40.0 / SCALE, 2.6 / SCALE, 0.5 / SCALE),
		(40.0 / SCALE, 11.8 / SCALE, 0.5 / SCALE),
		(31.9 / SCALE, 11.6 / SCALE, 1.4 / SCALE),
	)
	#: How far the pad stands proud of the moulding.
	proud: float = 0.36 / SCALE
	#: Radius of its edges.
	edge: float = 0.34 / SCALE
	#: Size of a cell of its mesh.
	cell: float = 0.034
	#: Cells of empty space round the pad where it is meshed.
	room_cells: int = 2


#: The grip pad.
PAD = PadDimensions()


@dataclass(frozen=True)
class TriggerDimensions:
	"""The small black trigger inside the loop."""

	#: Outline as (x, z, corner radius).
	outline: tuple[Corner, ...] = (
		(20.9 / SCALE, 12.0 / SCALE, 0.4 / SCALE),
		(26.4 / SCALE, 11.4 / SCALE, 0.6 / SCALE),
		(25.4 / SCALE, 9.0 / SCALE, 1.0 / SCALE),
		(23.4 / SCALE, 6.9 / SCALE, 0.9 / SCALE),
		(21.6 / SCALE, 7.3 / SCALE, 0.7 / SCALE),
		(22.3 / SCALE, 9.3 / SCALE, 1.6 / SCALE),
	)
	#: Half of its width.
	half: float = 1.1 / SCALE
	#: Radius of its edges.
	edge: float = 0.5 / SCALE


#: The trigger.
TRIGGER = TriggerDimensions()


@dataclass(frozen=True)
class BowDimensions:
	"""The front handle, a bow of round tube that springs from both flanks of the motor."""

	#: Position along X.
	x: float = 8.0 / SCALE
	#: Radius of the tube.
	radius: float = 1.65 / SCALE
	#: The half of its line on the camera's side as (y, z), from inside the flank to the crown.
	half_line: tuple[tuple[float, float], ...] = (
		(-4.4 / SCALE, 5.8 / SCALE),
		(-7.8 / SCALE, 6.0 / SCALE),
		(-10.2 / SCALE, 8.6 / SCALE),
		(-10.7 / SCALE, 13.4 / SCALE),
		(-9.2 / SCALE, 18.4 / SCALE),
		(-5.4 / SCALE, 21.8 / SCALE),
		(0.0, 23.0 / SCALE),
	)
	#: Distance between the cross sections along the line.
	spacing: float = 0.12 / SCALE
	#: Height of the middle that the crown of the bow curves round.
	middle_z: float = 11.0 / SCALE
	#: Profile of a foot as (out from the flank, radius, corner radius), from the axis out and back to it.
	foot: tuple[Corner, ...] = (
		(-1.0 / SCALE, 0.0, 0),
		(-1.0 / SCALE, 2.35 / SCALE, 0),
		(0.6 / SCALE, 2.35 / SCALE, 0.55 / SCALE),
		(1.5 / SCALE, 1.72 / SCALE, 0.4 / SCALE),
		(1.9 / SCALE, 1.72 / SCALE, 0.2 / SCALE),
		(1.9 / SCALE, 0.0, 0),
	)
	#: Height of the axis of the feet.
	foot_z: float = 5.85 / SCALE


#: The front handle.
BOW = BowDimensions()


@dataclass(frozen=True)
class BarDimensions:
	"""The orange safety bar, a smooth strip let into the crown of the bow."""

	#: Angle round the middle of the crown that the bar runs over (degrees).
	span_deg: float = 80.0
	#: Height of its crest over the skin of the tube.
	proud: float = 0.45 / SCALE
	#: Half of the angle of the channel in the tube that holds it (degrees).
	channel_deg: float = 58.0
	#: Distance from the axis of the tube to the floor of the channel.
	floor: float = 0.8 / SCALE
	#: Gap between the bar and the walls of the channel.
	gap: float = 0.13 / SCALE
	#: Height of the edges of the bar over the axis of the tube.
	shoulder: float = 1.33 / SCALE
	#: Length over which each end rounds off.
	end: float = 1.3 / SCALE
	#: Points round the back of the tube.
	back_points: int = 48
	#: Points across the floor of the channel and across the bar.
	face_points: int = 20
	#: Share of its width and of its height that the bar keeps at the very end.
	tip: tuple[float, float] = (0.55, 0.85)
	#: Edges of the channel and of the bar sharper than this stay hard (degrees).
	crease_deg: float = 35.0


#: The safety bar.
BAR = BarDimensions()


@dataclass(frozen=True)
class GuardDimensions:
	"""The black hand guard, a shield across the housing with a rolled rim and two ribs."""

	#: Front and rear face along X.
	span: tuple[float, float] = (-0.6 / SCALE, 0.1 / SCALE)
	#: The shield over the housing as (y, z, corner radius), from its lower corner on the camera's side.
	outline: tuple[Corner, ...] = (
		(-10.6 / SCALE, 5.0 / SCALE, 1.5 / SCALE),
		(-10.6 / SCALE, 10.2 / SCALE, 3.0 / SCALE),
		(-6.2 / SCALE, 15.2 / SCALE, 5.0 / SCALE),
		(6.2 / SCALE, 15.2 / SCALE, 5.0 / SCALE),
		(10.6 / SCALE, 10.2 / SCALE, 3.0 / SCALE),
		(10.6 / SCALE, 5.0 / SCALE, 1.5 / SCALE),
	)
	#: Gap round the housing where it passes through the shield.
	clearance: float = 0.14 / SCALE
	#: Radius of the lower corners of the opening for the housing.
	notch_round: float = 0.5 / SCALE
	#: Edge radius of the sheet.
	edge: float = 0.25 / SCALE
	#: Radius of the rolled rim.
	rim: float = 0.55 / SCALE
	#: Length over which the ends of the ribs round off.
	rib_end: float = 0.6 / SCALE
	#: Length over which the rim thins away into the underside at each of its ends.
	rim_end: float = 3.6 / SCALE
	#: How far the rim runs on along the underside beyond each lower corner.
	rim_run: float = 4.5 / SCALE
	#: Share of its radius that a bead keeps at its very end.
	end_tip: float = 0.15
	#: Halvings that find the skin of the housing.
	halvings: int = 40
	#: Radius of a rib.
	rib: float = 0.5 / SCALE
	#: The ribs as ((y, z) of the foot, (y, z) of the head), one on each side.
	ribs: tuple[tuple[tuple[float, float], tuple[float, float]], ...] = (
		((-7.9 / SCALE, 6.4 / SCALE), (-7.9 / SCALE, 11.4 / SCALE)),
		((7.9 / SCALE, 6.4 / SCALE), (7.9 / SCALE, 11.4 / SCALE)),
	)


#: The hand guard.
GUARD = GuardDimensions()


@dataclass(frozen=True)
class CoilLay:
	"""The bundle of the lead on the floor beside the tool, under its handles in the picture."""

	#: Middle of the ring on the floor.
	middle: tuple[float, float, float] = (2.1 / SCALE, -21.8 / SCALE, 0.0)
	#: Mean radius of the turns.
	radius: float = 9.2 / SCALE
	#: Radius of the cable.
	cable_radius: float = 0.69 / SCALE
	#: Number of turns.
	turns: int = 11
	#: Turns side by side in the lowest layer.
	across: int = 4
	#: Angle at which the lead comes in (degrees).
	enter_deg: float = -8.0
	#: Angle at which it goes out to the plug (degrees).
	leave_deg: float = -100.0


#: The bundle of the lead.
COIL_LAY = CoilLay()


@dataclass(frozen=True)
class CordDimensions:
	"""The lead from the rear of the loop into the bundle and from there to the plug."""

	#: Where the lead leaves the loop.
	exit: tuple[float, float, float] = (36.0 / SCALE, 0.0, 4.6 / SCALE)
	#: Direction in which it leaves.
	exit_heading: tuple[float, float, float] = (1.0, 0.0, -0.3)
	#: The arc from the loop down to the bundle.
	approach: tuple[tuple[float, float, float], ...] = (
		(41.4 / SCALE, -3.6 / SCALE, 1.6 / SCALE),
		(30.5 / SCALE, -14.4 / SCALE, 0.7 / SCALE),
	)
	#: From the bundle down to the plug.
	tail: tuple[tuple[float, float, float], ...] = (
		(-2.6 / SCALE, -33.6 / SCALE, 2.0 / SCALE),
	)
	#: Where the cable enters the plug.
	plug: tuple[float, float, float] = (-7.3 / SCALE, -34.0 / SCALE, 3.26 / SCALE)
	#: Direction in which the plug points, toward the camera.
	plug_heading: tuple[float, float, float] = (-0.79, -0.61, 0.0)
	#: Turn of the pins about the plug's axis, side by side.
	pin_roll_deg: float = 90.0
	#: Size of sleeve, cable and plug as a share of the jigsaw's, which gives the cable the bundle's radius.
	size: float = 0.69 / SCALE / 0.36


#: The lead.
CORD = CordDimensions()


@dataclass(frozen=True)
class StrapDimensions:
	"""The black band that holds the bundle at one place."""

	#: Angle round the coil at which it sits (degrees).
	angle_deg: float = 132.0
	#: Width of the band along the cable.
	width: float = 2.6 / SCALE
	#: Thickness of the band.
	thickness: float = 0.45 / SCALE
	#: Directions round the section of the bundle in which the band is measured.
	directions: int = 144
	#: Half of the angle round the coil within which a point of the lead counts for the section (degrees).
	nearby_deg: float = 9.0
	#: Points of the bundle's line that are measured within one radius of the cable.
	samples_per_radius: int = 3
	#: Edges of the band sharper than this stay hard (degrees).
	crease_deg: float = 40.0


#: The strap.
STRAP = StrapDimensions()


@dataclass(frozen=True)
class TagDimensions:
	"""The off-white sleeve pushed over the strap, which bends with it over the top of the bundle."""

	#: Length across the bundle, in which the words read.
	length: float = 5.2 / SCALE
	#: Size along the cable.
	width: float = 3.1 / SCALE
	#: Thickness of its wall.
	thickness: float = 0.32 / SCALE
	#: Corner radius seen from above.
	corner: float = 0.6 / SCALE
	#: Edge radius of its wall.
	edge: float = 0.13 / SCALE
	#: The words on it.
	words: str = "10 m"
	#: Cap height of those words.
	cap_height: float = 1.5 / SCALE
	#: Sections along the sleeve.
	steps: int = 80
	#: Longest step of the print across the bend.
	print_step: float = 0.04
	#: Direction on the floor that reads rightward in the picture.
	reading: tuple[float, float, float] = (0.669, -0.743, 0.0)


#: The tag.
TAG = TagDimensions()


@dataclass(frozen=True)
class RatingDimensions:
	"""The blade length in light print on the black shield, on the band over the nose."""

	#: The words.
	text: str = "50 cm"
	#: Cap height.
	cap_height: float = 1.55 / SCALE
	#: Height of the middle of the words.
	height: float = 12.65 / SCALE


#: The print on the shield.
RATING = RatingDimensions()


@dataclass(frozen=True)
class VentDimensions:
	"""The dot grille low on the rear of the camera's flank, where the bow leaves it open."""

	#: Middle of the first dot as (x, z).
	start: tuple[float, float] = (11.3 / SCALE, 4.3 / SCALE)
	#: Distance between dots along X and along Z.
	pitch: tuple[float, float] = (1.15 / SCALE, 1.15 / SCALE)
	#: Dots in a row and rows.
	count: tuple[int, int] = (4, 4)
	#: Radius of a dot.
	radius: float = 0.4 / SCALE
	#: Depth of a hole.
	depth: float = 0.6 / SCALE
	#: Radius of its lip.
	lip: float = 0.09 / SCALE
	#: Segments round a hole.
	segments: int = 32
	#: Flat rectangle of the flank that the grille is cut into, as two (x, z) corners.
	field: tuple[tuple[float, float], tuple[float, float]] = (
		(10.2 / SCALE, 3.4 / SCALE),
		(16.0 / SCALE, 8.8 / SCALE),
	)


#: The dot grille.
VENTS = VentDimensions()


#: Camera setups of the hedge trimmer, by shot name.
TRIMMER_SHOTS = MappingProxyType(
	{
		# From the front left and well above, so that the blade, both handles and the coil lie open.
		"hero": Shot(
			rig="large",
			azimuth_deg=48.0,
			elevation_deg=34.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1098),
			# The lights stand a little further round to the camera's flank, which the bow shades.
			rig_azimuth_deg=-18.0,
			# The overhead box lights the flats of the blade, which look up and mirror it.
			panel_gains=(("overhead", 6.5),),
		),
	}
)
