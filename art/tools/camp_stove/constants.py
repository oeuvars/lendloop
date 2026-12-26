"""Dimensions and camera shots of the single burner camp stove.

Units are cm of the model, which is built at 1 to 2: a length of the real stove is halved, so that the
34 by 26 cm body suits the lights of the studio. The table is Z zero. X runs along the front, the pan
toward -X and the lid of the canister bay toward +X. The front wall with the grille and the knob faces -Y.
Heights of the pan, the burner and the pan support count from the top of the body.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from geometry.types import Corner
from shared_types import Fit, Shot


@dataclass(frozen=True)
class BodyDimensions:
	"""The off-white moulding: a rounded box whose walls lean in."""

	#: Half of the length along X at the underside.
	half_length: float = 8.5
	#: Half of the depth along Y at the underside.
	half_depth: float = 6.5
	#: Corner radius in plan at the underside.
	corner: float = 1.5
	#: Height of the underside.
	bottom: float = 0.4
	#: Height of the flat of the top.
	top: float = 4.0
	#: Lean of the walls toward the middle (degrees).
	lean_deg: float = 2.0
	#: Edge radius round the top.
	top_edge: float = 0.5
	#: Edge radius round the underside.
	bottom_edge: float = 0.2


#: The moulding.
BODY = BodyDimensions()


@dataclass(frozen=True)
class PartLine:
	"""The thin line round the body between its two shells."""

	#: Height of its middle. A step under the drawing's, so that the scale of the knob clears it.
	height: float = 1.2
	#: Width of the groove.
	gap: float = 0.045
	#: Edge radius of both shells at the groove.
	edge: float = 0.02
	#: How far the floor of the groove lies behind the skin.
	depth: float = 0.08
	#: How far the floor strip reaches behind each shell.
	overlap: float = 0.06


#: The part line.
PART_LINE = PartLine()


@dataclass(frozen=True)
class PanDimensions:
	"""The black enamelled dish let into the top, with its rolled rim."""

	#: Middle along X. A little right of the drawing's, so that the rim clears the rounded edge of the top.
	center_x: float = -2.7
	#: Outer radius of the rim.
	radius: float = 5.15
	#: How far the rim stands over the top.
	proud: float = 0.14
	#: Width of the roll of the rim.
	roll: float = 0.27
	#: Outer and inner fillet of the roll.
	fillets: tuple[float, float] = (0.13, 0.12)
	#: Where the outer foot of the rim sinks into the top.
	foot: float = -0.05
	#: Radius where the inner wall meets the floor.
	floor_radius: float = 4.75
	#: Height of the floor at its outer edge.
	floor_edge: float = -0.25
	#: Height of the floor in the middle.
	floor_middle: float = -0.65
	#: Fillet between the inner wall and the floor.
	floor_fillet: float = 0.14
	#: Radius of the hole in the body, hidden under the rim.
	hole_radius: float = 5.06
	#: Depth of that hole.
	hole_depth: float = 0.95
	#: Radius of the lip of that hole.
	hole_lip: float = 0.02
	#: Segments round the rim and the hole.
	segments: int = 256

	def floor_at(self, radius: float) -> float:
		"""Height of the floor at a distance from the middle of the pan."""
		return self.floor_middle + (self.floor_edge - self.floor_middle) * radius / self.floor_radius


#: The pan.
PAN = PanDimensions()


@dataclass(frozen=True)
class BurnerDimensions:
	"""The burner head in the middle of the pan. Heights count from the floor in the middle."""

	#: Radius of the black neck that the head stands on.
	neck_radius: float = 1.3
	#: Lower and upper end of the neck.
	neck: tuple[float, float] = (-0.04, 0.34)
	#: Radius of the flange under the ports and of the ring over them.
	radius: float = 1.9
	#: Lower and upper end of the flange under the ports.
	flange: tuple[float, float] = (0.3, 0.56)
	#: Lower and upper chamfer of the flange.
	flange_chamfer: float = 0.09
	#: Radius of the band with the ports.
	port_radius: float = 1.76
	#: Inner radius of the band, buried.
	port_inner: float = 1.4
	#: Lower and upper end of the band.
	port_band: tuple[float, float] = (0.55, 0.95)
	#: Number of ports.
	ports: int = 36
	#: Steps of the mesh across one port and the wall beside it.
	port_segments: int = 10
	#: How many of those steps a port takes.
	port_share: int = 4
	#: Depth of a port.
	port_depth: float = 0.15
	#: How far the black core stands over the floor of a port.
	core_proud: float = 0.004
	#: Lower and upper end of the ring over the ports.
	ring: tuple[float, float] = (0.93, 1.2)
	#: Radius of the roll on the upper edge of that ring.
	ring_roll: float = 0.17
	#: Radius of the lower edges.
	edge: float = 0.03
	#: Radius of the first step of the cap.
	cap_radius: float = 1.38
	#: Upper end of the first step.
	cap_top: float = 1.38
	#: Radius that rolls its edge.
	cap_roll: float = 0.11
	#: Radius of the boss on the cap.
	boss_radius: float = 0.74
	#: Upper end of the boss.
	boss_top: float = 1.52
	#: Radius that rolls its edge.
	boss_roll: float = 0.09


#: The burner.
BURNER = BurnerDimensions()


@dataclass(frozen=True)
class IgniterDimensions:
	"""The slim ignition pin beside the burner: a ceramic sleeve with a bent wire. Heights count from the top."""

	#: Angle round the middle of the pan, counterclockwise from +X (degrees).
	angle_deg: float = 282.0
	#: Distance from the middle of the pan.
	reach: float = 2.55
	#: Radius of the steel nut at its foot.
	nut_radius: float = 0.3
	#: Height of the nut.
	nut_height: float = 0.14
	#: Radius of the sleeve.
	sleeve_radius: float = 0.19
	#: Upper end of the sleeve.
	sleeve_top: float = 0.34
	#: Edge radius of nut and sleeve.
	edge: float = 0.05
	#: Radius of the wire.
	wire_radius: float = 0.065
	#: How high the wire stands before it bends toward the burner.
	wire_top: float = 0.5
	#: How far it runs toward the burner.
	wire_run: float = 0.42
	#: Radius of its bend.
	wire_bend: float = 0.18
	#: Distance between the stations of the wire.
	spacing: float = 0.03


#: The ignition pin.
IGNITER = IgniterDimensions()


@dataclass(frozen=True)
class SupportDimensions:
	"""The pan support: four arms of round rod on a ring. Reaches count from the middle of the pan."""

	#: Angle of the first arm, counterclockwise from +X (degrees). The others follow a quarter turn apart.
	first_angle_deg: float = 45.0
	#: Radius of the ring that lies in the pan.
	ring_reach: float = 4.16
	#: Radius of the rod of the ring.
	ring_rod: float = 0.19
	#: Radius of the rod of an arm.
	rod: float = 0.32
	#: Where an arm comes up from the ring onto the rim of the pan, as (reach, height of the middle of the rod).
	knee: tuple[float, float] = (5.16, 0.81)
	#: Radius of the bend there.
	knee_bend: float = 0.4
	#: Where the upright leg of an arm bends over.
	bend_reach: float = 5.1
	#: Height of the middle of the rod where it runs toward the burner.
	height: float = 2.18
	#: Radius of that bend.
	bend: float = 0.6
	#: Where an arm ends over the burner.
	end_reach: float = 1.72
	#: Fillet where an arm is welded to the ring.
	weld: float = 0.12
	#: Where the three notches lie on an arm.
	notches: tuple[float, float, float] = (2.5, 3.15, 3.8)
	#: Radius of the round file that cut a notch.
	notch_radius: float = 0.17
	#: Depth of a notch.
	notch_depth: float = 0.13
	#: Radius of the edges of a notch.
	notch_edge: float = 0.066
	#: Size of a cell of the mesh.
	cell: float = 0.032
	#: Distance between the points of the path that the distance is taken to.
	spacing: float = 0.12


#: The pan support.
SUPPORT = SupportDimensions()


@dataclass(frozen=True)
class LidDimensions:
	"""The lid over the bay of the canister, flush with the top."""

	#: Left and right end along X.
	span: tuple[float, float] = (3.8, 7.68)
	#: Half of the depth along Y.
	half_depth: float = 5.45
	#: Corner radius.
	corner: float = 0.68
	#: Width of the seam round it.
	seam: float = 0.06
	#: Thickness of the lid.
	thickness: float = 0.25
	#: Edge radius of its top and of its underside.
	edges: tuple[float, float] = (0.01, 0.035)
	#: Width and depth of the notch for a fingertip in the front edge, through which the dark bed shows.
	notch: tuple[float, float] = (1.2, 0.68)
	#: Corner radius of the notch where it meets the edge and at its far end.
	notch_corners: tuple[float, float] = (0.08, 0.34)
	#: Depth of the pocket in the body that it lies in.
	bed: float = 0.32
	#: Radius of the lip of that pocket.
	bed_lip: float = 0.025


#: The lid.
LID = LidDimensions()


@dataclass(frozen=True)
class GrilleDimensions:
	"""The field of fine dots on the front wall, at the pitch of the jigsaw's."""

	#: Middle along X.
	center_x: float = -4.3
	#: Holes across.
	columns: int = 9
	#: Rows of holes.
	rows: int = 3
	#: Distance between hole centres.
	pitch: float = 0.5
	#: Radius of a hole.
	radius: float = 0.14
	#: Radius of the rounded rim.
	lip: float = 0.035
	#: Depth of a hole.
	depth: float = 0.45
	#: Segments round a hole.
	segments: int = 48


#: The grille.
GRILLE = GrilleDimensions()


@dataclass(frozen=True)
class FrontLayout:
	"""The line that the grille, the print and the knob share on the front wall."""

	#: Height of the shared centre line.
	center_z: float = 2.4
	#: Middle of the gas knob along X.
	knob_x: float = 5.45
	#: Middle of the rating along X.
	rating_x: float = 0.9


#: Layout of the front wall.
FRONT = FrontLayout()


@dataclass(frozen=True)
class RatingDimensions:
	"""The power printed between the grille and the knob."""

	#: What is printed.
	text: str = "2.2 kW"
	#: Cap height.
	cap_height: float = 0.34


#: The rating.
RATING = RatingDimensions()


@dataclass(frozen=True)
class ScaleDimensions:
	"""The gas scale printed round the left side of the knob. Angles are counterclockwise from +X on the wall."""

	#: Distance of the marks from the middle of the knob.
	radius: float = 1.42
	#: What marks the closed position.
	zero: str = "0"
	#: Cap height of that mark.
	zero_height: float = 0.36
	#: Angle of that mark, at which the pointer of the knob stands (degrees).
	zero_deg: float = 139.0
	#: Angle of the small flame (degrees).
	small_deg: float = 157.0
	#: Height of the small flame.
	small_height: float = 0.4
	#: Angle of the large flame (degrees).
	large_deg: float = 214.0
	#: Height of the large flame.
	large_height: float = 0.62
	#: Angles of the thin and of the wide end of the wedge (degrees).
	wedge_deg: tuple[float, float] = (170.0, 197.0)
	#: Width of the wedge at those ends.
	wedge_width: tuple[float, float] = (0.025, 0.21)
	#: Points along each side of the wedge.
	wedge_points: int = 32
	#: Outline of a flame one unit high, as (u, v, fillet) from the middle of its foot: a main tongue and a
	#: short one beside it.
	flame: tuple[Corner, ...] = (
		(0.0, 0.0, 0.24),
		(0.31, 0.08, 0.22),
		(0.37, 0.36, 0.2),
		(0.31, 0.68, 0.012),
		(0.17, 0.5, 0.09),
		(0.13, 0.74, 0.14),
		(-0.07, 1.0, 0.012),
		(-0.11, 0.7, 0.18),
		(-0.32, 0.44, 0.22),
		(-0.34, 0.18, 0.22),
		(-0.18, 0.01, 0.18),
	)
	#: Outline of the light heart of a flame, in the same units.
	heart: tuple[Corner, ...] = (
		(0.01, 0.1, 0.11),
		(0.16, 0.22, 0.09),
		(0.03, 0.48, 0.008),
		(-0.14, 0.23, 0.1),
	)


#: The scale.
SCALE = ScaleDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""The orange gas knob. Heights count from the front wall along the axis of the knob."""

	#: Radius of the flange against the wall.
	flange_radius: float = 1.0
	#: Height of the flange.
	flange_height: float = 0.17
	#: How far the flange sinks into the wall.
	root: float = 0.05
	#: Edge radius of the flange.
	flange_edge: float = 0.07
	#: Radius of the body at its foot and at its face.
	radii: tuple[float, float] = (0.93, 0.77)
	#: Height of the face.
	face: float = 0.86
	#: Radius that rounds the rim of the face on the outside.
	face_edge: float = 0.09
	#: Radius of the dished middle of the face, inside the rim.
	dish_radius: float = 0.62
	#: Height of the floor of the dish.
	dish_floor: float = 0.72
	#: Edge radius of the wall of the dish.
	dish_edge: float = 0.045
	#: Width of the grip bar, about a quarter of the knob's.
	bar_width: float = 0.46
	#: Length of the grip bar, from rim to rim of the face. Its ends stay inside the rim.
	bar_length: float = 1.47
	#: Lower and upper end of the grip bar. The lower one lies under the floor of the dish.
	bar_span: tuple[float, float] = (0.66, 1.07)
	#: Corner radius of the side view at the lower end and at the upper end, which makes the ends soft.
	bar_ends: tuple[float, float] = (0.15, 0.19)
	#: Edge radius of its two long sides.
	bar_edge: float = 0.12
	#: Where the white pointer starts and ends, from the middle, toward the zero of the scale.
	pointer: tuple[float, float] = (0.12, 0.54)
	#: Width of the pointer.
	pointer_width: float = 0.11


#: The knob.
KNOB = KnobDimensions()


@dataclass(frozen=True)
class FootDimensions:
	"""Four black feet."""

	#: Distance of their middles from the middle of the body along X and Y.
	spread: tuple[float, float] = (7.25, 5.45)
	#: Radius of a foot.
	radius: float = 0.8
	#: How far a foot runs into the body.
	sink: float = 0.05
	#: Edge radius.
	edge: float = 0.14


#: The feet.
FEET = FootDimensions()

#: Camera setups of the camp stove, by shot name.
CAMP_STOVE_SHOTS = MappingProxyType(
	{
		# The front wall leads, the pan on the left, seen from high enough to read the burner.
		"hero": Shot(
			azimuth_deg=30.0,
			elevation_deg=28.0,
			roll_deg=0.0,
			focal_mm=120.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 957),
			rig_azimuth_deg=-32.0,
			rig="box",
			# The front wall a step over the top, which stays as it is.
			panel_gains=(("front-card", 1.2),),
		),
	}
)
