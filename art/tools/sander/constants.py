"""Dimensions and camera shots of the third sheet sander.

Units are cm. The abrasive sheet lies on Z zero and the sander is centred on the
Z axis with its length along X. The front end is toward -X, the rear end with the
dust port toward +X, and the grille and the switch face -Y.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class AbrasiveDimensions:
	"""The sheet wrapped under the pad and up round both ends, and its mineral surface."""

	#: Thickness of the sheet.
	thickness: float = 0.12
	#: Width across the sander.
	width: float = 9.9
	#: How far the sheet reaches in from each end of the pad, past the clamp bar.
	reach: float = 1.4
	#: Points round each quarter bend.
	bend_segments: int = 16
	#: Linear colour of the grit, a neutral brown grey.
	color: tuple[float, float, float] = (0.19, 0.16, 0.14)
	#: Mineral grains per cm.
	grain_scale: float = 22.0
	#: Darkest and lightest grain as shares of the colour.
	grain_shares: tuple[float, float] = (0.45, 1.65)
	#: Height of the grain bumps.
	grain_depth: float = 0.022
	#: Roughness of the surface.
	roughness: float = 0.95
	#: Specular level, low because the grains scatter.
	specular: float = 0.15


#: The abrasive sheet.
ABRASIVE = AbrasiveDimensions()


@dataclass(frozen=True)
class PadDimensions:
	"""The black pad and the narrow waist that carries the body."""

	#: Length along X.
	length: float = 20.8
	#: Width along Y.
	width: float = 9.8
	#: Thickness of the pad.
	thickness: float = 1.1
	#: Bend radius of both edges at each end, which the sheet follows.
	end_radius: float = 0.4
	#: Edge radius of the two long sides.
	side_edge: float = 0.08
	#: Length and width of the waist.
	waist_size: tuple[float, float] = (17.4, 8.3)
	#: Corner radius of the waist.
	waist_corner: float = 1.3
	#: Height of the waist.
	waist_height: float = 0.5
	#: Edge radius of the waist.
	waist_edge: float = 0.03

	@property
	def bottom(self) -> float:
		"""Height of the underside of the pad, on top of the sheet."""
		return ABRASIVE.thickness

	@property
	def top(self) -> float:
		"""Height of the top of the pad."""
		return self.bottom + self.thickness


#: Pad and waist.
PAD = PadDimensions()


@dataclass(frozen=True)
class BodyDimensions:
	"""The off-white motor housing."""

	#: Length along X, two to one with the width.
	length: float = 18.5
	#: Width along Y.
	width: float = 9.3
	#: Radius of the four vertical corners.
	corner: float = 1.6
	#: Height from the waist to the flat of the top.
	height: float = 4.6
	#: Edge radius of the top.
	top_edge: float = 0.35
	#: Edge radius of the crisp bottom edge.
	bottom_edge: float = 0.018
	#: How far the front panel reaches into the body, behind every hole and window.
	panel_depth: float = 0.7
	#: Corner radius and edge radius of the panel, small enough to leave no visible seam.
	panel_edges: tuple[float, float] = (0.004, 0.001)
	#: Distance within which a face of the plain box counts as lying on a plane.
	plane_slack: float = 1e-4
	#: Share of the rim radius of a hole below which the panel is black.
	dark_from: float = 0.98

	@property
	def base(self) -> float:
		"""Height of the underside of the body."""
		return PAD.top + PAD.waist_height

	@property
	def top(self) -> float:
		"""Height of the flat of the top."""
		return self.base + self.height

	@property
	def front(self) -> float:
		"""Position of the long front face along Y."""
		return -self.width / 2


#: The body.
BODY = BodyDimensions()


@dataclass(frozen=True)
class GripDimensions:
	"""The palm knob that grows out of the top toward the front."""

	#: Position of the middle of the dome along X.
	center_x: float = -2.15
	#: Length of the dome.
	length: float = 10.1
	#: Width of the dome.
	width: float = 5.35
	#: Height of the highest point above the flat of the top, six tenths of the body.
	height: float = 2.75
	#: Moves the highest point forward. A third puts it a third of the length from the front.
	skew: float = 1 / 3
	#: Power of the plan outline. Two is an ellipse and more is squarer.
	plan_power: float = 2.7
	#: Power of the side view. More than two keeps the height longer and rounds both ends.
	profile_power: float = 2.5
	#: Radius of the fillet round the foot.
	fillet: float = 0.9
	#: Grid points of the top along and across.
	grid: tuple[int, int] = (460, 240)
	#: Faces of the dome mesh that distances are measured from, along and around.
	dome_grid: tuple[int, int] = (320, 144)
	#: Angle the dome mesh carries on below the flat on each side (radians).
	dome_tuck: float = 0.15
	#: Halvings that find the height of the fillet.
	bisections: int = 18
	#: Step of the slope that gives the normals of the dome.
	normal_step: float = 1e-4


#: The palm knob.
GRIP = GripDimensions()


@dataclass(frozen=True)
class GrilleDimensions:
	"""The grid of round holes on the front face."""

	#: Holes across.
	columns: int = 9
	#: Rows of holes.
	rows: int = 5
	#: Distance between hole centres.
	pitch: float = 0.5
	#: Radius of a hole, the same as on the drill.
	radius: float = 0.14
	#: Radius of the rounded rim of a hole, as wide as the chamfer on the drill.
	lip: float = 0.035
	#: Depth of a hole.
	depth: float = 0.45
	#: Segments around a hole.
	segments: int = 48

	@property
	def width(self) -> float:
		"""Extent of the holes across."""
		return (self.columns - 1) * self.pitch + 2 * self.radius

	@property
	def height(self) -> float:
		"""Extent of the holes up."""
		return (self.rows - 1) * self.pitch + 2 * self.radius


#: The grille.
GRILLE = GrilleDimensions()


@dataclass(frozen=True)
class PlateDimensions:
	"""The upright black plate with the slider, as tall as the grille."""

	#: Width of the plate, as wide as four columns of holes.
	width: float = 1.78
	#: Corner radius of the plate.
	corner: float = 0.2
	#: How far the face stands proud of the body.
	proud: float = 0.02
	#: Thickness of the plate.
	thickness: float = 0.32
	#: Edge radius of the face.
	edge: float = 0.03
	#: Edge radius of the back of the plate.
	back_edge: float = 0.01
	#: Radius of the lip of the slot.
	slot_lip: float = 0.02
	#: Gap between the plate and the window in the body.
	groove: float = 0.045
	#: Radius of the edge of the window.
	window_edge: float = 0.025
	#: Space between the edge of the plate and the slot.
	margin: float = 0.14
	#: Depth of the slot the slider runs in.
	slot_depth: float = 0.14
	#: Clearance between the slider and the sides and ends of the slot.
	slot_clearance: float = 0.035
	#: Width and length of the slider. It travels up and down.
	slider: tuple[float, float] = (0.8, 1.1)
	#: Corner radius of the slider.
	slider_corner: float = 0.12
	#: Height of the slider above the plate face.
	slider_height: float = 0.17
	#: Edge radius of the slider top.
	slider_edge: float = 0.06
	#: Number of grip lines cut into the slider.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.2
	#: Length and width of a grip line.
	grip_line: tuple[float, float] = (0.54, 0.065)
	#: Depth of a grip line.
	grip_depth: float = 0.065
	#: Cap height of the labels.
	label_height: float = 0.25
	#: Gap between the slot and the labels.
	label_gap: float = 0.16


#: Black plate, slider and labels.
PLATE = PlateDimensions()


@dataclass(frozen=True)
class FaceLayout:
	"""Places the switch and the grille as one group in the middle of the long face."""

	#: Gap between the plate and the grille, in hole pitches.
	gap_pitches: int = 2

	@property
	def center_z(self) -> float:
		"""Height of the shared centre line, the middle of the flat of the face."""
		return (BODY.base + BODY.top - BODY.top_edge) / 2

	@property
	def group_width(self) -> float:
		"""Extent of the plate, the gap and the grille."""
		return PLATE.width + self.gap_pitches * GRILLE.pitch + GRILLE.width

	@property
	def plate_x(self) -> float:
		"""Middle of the plate, under the grip."""
		return -(self.group_width - PLATE.width) / 2

	@property
	def grille_x(self) -> float:
		"""Middle of the grille, toward the dust port."""
		return (self.group_width - GRILLE.width) / 2


#: Layout of the front face.
FACE = FaceLayout()


@dataclass(frozen=True)
class PortDimensions:
	"""The open black tube of the dust port on the rear end."""

	#: Outer radius of the tube.
	radius: float = 1.3
	#: Radius of the bore.
	bore: float = 1.06
	#: How far the tube leaves the body.
	length: float = 1.8
	#: Radius of both edges of the lip.
	lip: float = 0.1
	#: How far the tube is sunk into the body.
	root: float = 0.05
	#: Depth of the floor of the bore beyond the end of the body.
	floor: float = 0.01


#: Dust port.
PORT = PortDimensions()


@dataclass(frozen=True)
class ClampDimensions:
	"""A flat bar on each end of the sheet and the wire lever that presses it down.

	Distances along X run outward from the middle of the sander.
	"""

	#: Position of the middle of the bar.
	bar_x: float = 9.75
	#: Width, length and height of the flat bar.
	bar: tuple[float, float, float] = (0.9, 9.4, 0.14)
	#: Corner radius of the bar in plan.
	bar_corner: float = 0.18
	#: Edge radius of the underside and of the top of the bar.
	bar_edges: tuple[float, float] = (0.01, 0.05)
	#: Radius of the wire.
	wire: float = 0.16
	#: Radius of each bend of the wire.
	bend: float = 0.4
	#: Largest share of a straight run that one bend may take.
	bend_share: float = 0.49
	#: Position of the hinge along the pad.
	hinge_x: float = 8.9
	#: Height of the hinge above the underside of the pad.
	hinge_height: float = 0.5
	#: How far the wire runs into the side of the pad.
	hinge_depth: float = 0.3
	#: How far the wire runs outside the side of the pad.
	side_gap: float = 0.22
	#: Where the arm reaches the height of the bar, behind its middle and in from its own outer run.
	landing: tuple[float, float] = (0.35, 0.15)
	#: How far the thumb run lies beyond the middle of the bar, its half width and its lift.
	thumb: tuple[float, float, float] = (1.5, 2.2, 0.55)
	#: Radius and height of the boss the wire turns in.
	boss: tuple[float, float] = (0.34, 0.14)
	#: Edge radius of the boss.
	boss_edge: float = 0.05
	#: How far the boss is sunk into the side of the pad.
	boss_root: float = 0.02
	#: Segments around the wire.
	segments: int = 24
	#: Longest step along a bend (degrees).
	bend_step_deg: float = 6.0


#: Clamp bars and wire levers.
CLAMP = ClampDimensions()

#: Camera setups of the sander, by shot name.
SANDER_SHOTS = MappingProxyType(
	{
		# The long side leads, with the rear end, its clamp and the dust port beside it.
		"hero": Shot(
			azimuth_deg=-34.0,
			elevation_deg=25.0,
			roll_deg=0.0,
			focal_mm=200.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1400, 865),
			# The key is turned almost off and stands as a dark card over the rear end, which shades
			# the end face and the rear flank of the knob. The far card lights the long side from the
			# front left, and little light from above leaves the near flank of the knob softly shaded.
			rig_azimuth_deg=-106.0,
			panel_gains=(
				("key", 0.12),
				("overhead", 0.25),
				("flank-card", 1.0),
				("far-card", 9.0),
				("under-card", 8.5),
				("key-card", 0.0),
				("right-rim", 0.7),
				# Held on request, and used here only to keep the orange of the slider.
				("front-card", 1.6),
			),
			panel_links=(
				("far-card", ("body", "front-panel")),
				("front-card", ("slider",)),
				("under-card", ("body", "front-panel", "slider")),
				("sheen-strip", ("body", "front-panel", "slider", "dust-port", "switch", "label")),
				("right-rim", ("body", "front-panel", "slider", "dust-port", "switch", "label")),
			),
		),
	}
)
