"""Dimensions and camera shots of the drill.

Units are cm. The bore runs along X with the chuck toward -X, Z is up and the
gear selector faces -Y. Angles around the bore start at -Y and grow upward.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class PartLine:
	"""The groove between two parts."""

	#: Width of the groove.
	width: float = 0.04
	#: Depth of the groove below the surface.
	depth: float = 0.11
	#: Radius of the edges on both sides of the groove.
	edge: float = 0.018


#: The groove between two parts.
PART_LINE = PartLine()


@dataclass(frozen=True)
class BarrelDimensions:
	"""The off-white motor housing."""

	#: Radius of the barrel and the torque collar.
	radius: float = 3.1
	#: Rear of the barrel at the middle of its domed face. The front is at x zero.
	end: float = 13.5
	#: Radius of the rear edge.
	rear_edge: float = 0.5
	#: Radius of the sphere that domes the rear face.
	dome: float = 40.0
	#: Position of the part line before the rear cap.
	part_x: float = 11.0
	#: Stretch of the barrel built as a wrapped sheet, which holds both grilles.
	sheet_span: tuple[float, float] = (0.35, 10.75)
	#: Flat run of the rear cap between its part line and the rounded rear edge.
	cap_land: float = 0.2


#: The motor housing.
BARREL = BarrelDimensions()


@dataclass(frozen=True)
class EngravingDimensions:
	"""The rating cut into the camera side of the barrel and filled dark."""

	#: The line of text.
	text: str = "18 V  0 to 1500 rpm"
	#: Position of its left end along the bore, under the left edge of the selector disc.
	start_x: float = 1.6
	#: Angle round the barrel of the middle of its capitals (degrees). Zero faces -Y and grows upward.
	angle_deg: float = -37.0
	#: Cap height.
	cap_height: float = 0.29
	#: Depth of the cut.
	depth: float = 0.025


#: Engraved rating.
ENGRAVING = EngravingDimensions()


@dataclass(frozen=True)
class GrilleDimensions:
	"""Square grid of holes over the motor, on both flanks. It ends one pitch before the part line."""

	#: Holes along the bore.
	along: int = 9
	#: Holes around the barrel.
	around: int = 7
	#: Distance between hole centres.
	pitch: float = 0.55
	#: Radius of a hole.
	radius: float = 0.14
	#: Chamfer at the rim of a hole.
	chamfer: float = 0.035
	#: Depth of a hole.
	depth: float = 0.35


#: Motor grilles.
GRILLE = GrilleDimensions()


@dataclass(frozen=True)
class DiscDimensions:
	"""The black disc on each flank: gear selector on -Y, service disc on +Y."""

	#: Position of the disc centres along the bore.
	center_x: float = 3.0
	#: Radius of a disc.
	radius: float = 1.4
	#: Distance of the flat face from the bore axis, just proud of the barrel.
	face: float = 3.22
	#: Distance from the axis at which the disc starts, inside the barrel.
	back: float = 2.5
	#: Edge radius of the face.
	edge: float = 0.05
	#: Length and width of the selector slot.
	slot: tuple[float, float] = (1.36, 0.56)
	#: Depth of the slot.
	slot_depth: float = 0.12
	#: Length and width of the selector slider.
	slider: tuple[float, float] = (0.66, 0.48)
	#: Height of the slider above the face.
	slider_height: float = 0.16
	#: Number of grip lines on the slider.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.14
	#: Width and length of a grip line.
	grip_line: tuple[float, float] = (0.045, 0.32)
	#: Depth of a grip line.
	grip_depth: float = 0.035
	#: Distance of the gear numbers from the disc centre.
	number_x: float = 1.02
	#: Cap height of the gear numbers.
	number_height: float = 0.34
	#: Inner and outer radius of the ring on the service disc.
	ring: tuple[float, float] = (0.66, 0.78)
	#: Height of the ring above the face.
	ring_height: float = 0.035
	#: Radius of the service button.
	button_radius: float = 0.52
	#: Segments round a disc.
	segments: int = 192
	#: Edge radius of the hidden back of a disc.
	back_edge: float = 0.01
	#: Corner radius of the selector slot.
	slot_corner: float = 0.1
	#: Radius of the lip of the selector slot.
	slot_lip: float = 0.02
	#: How far the slider rests from the end of its slot.
	slider_rest: float = 0.035
	#: Corner radius of the selector slider seen from above.
	slider_corner: float = 0.09
	#: Edge radius of the top of the selector slider.
	slider_edge: float = 0.05
	#: How far the ring and the service button start below the face.
	sink: float = 0.02
	#: Edge radius of the ring on the service disc.
	ring_edge: float = 0.015
	#: Height of the service button above the face.
	button_height: float = 0.2
	#: Edge radius of the service button.
	button_edge: float = 0.08
	#: Rating lines under the service disc as (text, distance below the axis).
	rating: tuple = (("18 V", 1.83), ("0 to 1500 rpm", 2.3))
	#: Cap height of the rating.
	rating_height: float = 0.25


#: The two flank discs.
DISC = DiscDimensions()


@dataclass(frozen=True)
class CollarDimensions:
	"""Satin aluminium torque collar with its printed scale."""

	#: Front and rear of the collar.
	span: tuple[float, float] = (-2.1, -0.1)
	#: Where the knurl at the front ends.
	knurl_end: float = -1.5
	#: Radius under the collar.
	inner: float = 2.9
	#: Radius of the hole in the front face, which leaves a shadow gap round the chuck flange.
	face_bore: float = 2.72
	#: How far the front face sits behind the knurl.
	face_inset: float = 0.06
	#: Number of knurl teeth.
	knurl_teeth: int = 180
	#: Depth of a knurl tooth.
	knurl_depth: float = 0.06
	#: Edge radius of the smooth band.
	edge: float = 0.03
	#: Highest torque setting. Numbering starts at one.
	steps: int = 20
	#: Number that sits under the index line.
	setting: int = 8
	#: Angle of the index line (degrees).
	index_deg: float = 26.0
	#: Position of the numbers along the bore.
	number_x: float = -0.66
	#: Cap height of the numbers.
	number_height: float = 0.33
	#: Position where the ticks start, toward the numbers.
	tick_x: float = -1.14
	#: Length of the ticks under a number and between two numbers.
	tick_lengths: tuple[float, float] = (0.24, 0.13)
	#: Width of a tick.
	tick_width: float = 0.034
	#: Radius of the edge at the root of the knurl.
	root_edge: float = 0.012
	#: How far the front face returns along its bore.
	face_return: float = 0.2
	#: Radius of the edge of the bore in the front face.
	face_edge: float = 0.05
	#: Position of the index line on the barrel.
	index_x: float = 0.45
	#: Width and length of the index line.
	index_line: tuple[float, float] = (0.08, 0.5)


#: Torque collar.
COLLAR = CollarDimensions()


@dataclass(frozen=True)
class ChuckDimensions:
	"""Keyless chuck, its three jaws and the hidden spindle."""

	#: Outer radius of the chuck.
	radius: float = 2.1
	#: Radius under the sleeve.
	inner: float = 1.9
	#: Plain lip at the rear of the sleeve.
	lip_span: tuple[float, float] = (-2.45, -2.3)
	#: Flange at the rear of the chuck, which closes the bore of the collar.
	flange_span: tuple[float, float] = (-2.34, -1.85)
	#: Radius of the flange.
	flange_radius: float = 2.64
	#: Radius of the front edge of the flange, wide enough to carry a step of light.
	flange_edge: float = 0.11
	#: Knurled stretch.
	knurl_span: tuple[float, float] = (-4.4, -2.45)
	#: Number of knurl teeth.
	knurl_teeth: int = 132
	#: Depth of a knurl tooth.
	knurl_depth: float = 0.065
	#: Plain ring in front of the knurl.
	ring_span: tuple[float, float] = (-4.9, -4.44)
	#: Front of the cone.
	cone_end: float = -5.8
	#: Radius at the front of the cone.
	cone_radius: float = 1.15
	#: Radius of the steel nose.
	nose_radius: float = 0.9
	#: Front face of the nose.
	nose_end: float = -6.35
	#: Radius of the mouth in the nose.
	mouth_radius: float = 0.74
	#: Depth of the mouth.
	mouth_depth: float = 0.3
	#: Jaw silhouette as (x, distance from the bore, corner radius).
	jaw: tuple = (
		(-7.1, 0.3, 0.03),
		(-6.0, 0.3, 0.03),
		(-6.0, 0.68, 0.03),
		(-6.42, 0.68, 0.1),
		(-7.1, 0.46, 0.06),
	)
	#: Width of a jaw.
	jaw_width: float = 0.34
	#: Angle of the first jaw around the bore (degrees).
	jaw_angle_deg: float = 95.0
	#: Number of jaws, spaced evenly round the bore.
	jaw_count: int = 3
	#: Edge radius of a jaw.
	jaw_edge: float = 0.025
	#: Edge radius at the rear and at the front of the plain lip.
	lip_edges: tuple[float, float] = (0.025, 0.07)
	#: How far inside the radius of the nose the face of the cone starts.
	cone_inset: float = 0.1
	#: Radius of the edge round the front of the cone.
	cone_tip_edge: float = 0.05
	#: Radius of the edge between the cone and the sleeve.
	cone_edge: float = 0.08
	#: Radius of the edge at the rear of the cone.
	cone_back_edge: float = 0.02
	#: Radius of the edge of the mouth.
	mouth_edge: float = 0.02
	#: Radius of the edge round the front of the nose.
	nose_edge: float = 0.09
	#: How far the nose runs into the cone.
	nose_overlap: float = 0.05


#: Chuck.
CHUCK = ChuckDimensions()


@dataclass(frozen=True)
class SpindleDimensions:
	"""Black spindles under the collar and the chuck, seen only through the shadow gaps."""

	#: Radius of the spindle that backs the shadow gaps under the collar.
	collar_radius: float = 2.95
	#: Radius of that spindle where it passes the front of the collar.
	throat_radius: float = 1.8
	#: How far it runs ahead of the collar.
	lead: float = 0.2
	#: How far behind the front of the collar it widens.
	step: float = 0.3
	#: Edge radius of that step.
	step_edge: float = 0.02
	#: How far it runs past the rear of the collar.
	tail: float = 0.4
	#: How far the chuck spindle starts behind the front of the cone.
	inset: float = 0.1
	#: Radius of the chuck spindle inside the nose.
	nose_radius: float = 0.75
	#: Position where the chuck spindle reaches its full radius.
	shoulder: float = -4.6
	#: Full radius of the chuck spindle.
	radius: float = 1.85


#: Spindles.
SPINDLE = SpindleDimensions()


@dataclass(frozen=True)
class BitDimensions:
	"""Twist drill bit."""

	#: Position of the point.
	tip: float = -12.1
	#: Position of the end hidden in the chuck.
	base: float = -6.1
	#: Where the flutes run out into the shank.
	flute_end: float = -8.0
	#: Radius.
	radius: float = 0.3
	#: Axial advance of one full turn of the flutes.
	lead: float = 3.0


#: Twist drill bit.
BIT = BitDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""Straight off-white handle between the barrel and the battery."""

	#: Middle of the handle along the bore.
	center_x: float = 8.6
	#: Length along the bore and width across.
	section: tuple[float, float] = (3.6, 3.1)
	#: Corner radius of the section.
	corner: float = 1.2
	#: Radius of the edges of the part line down the front and back.
	part_edge: float = 0.012
	#: Shadow gap to the barrel.
	gap: float = 0.07
	#: Edge radius where the handle meets the barrel and the battery.
	edge: float = 0.1
	#: Inset of the black core seen through the gaps.
	core_inset: float = 0.07
	#: Front of the core, which is also the floor of the trigger recess.
	core_front: float = 7.35
	#: Corner radius of the front of the core.
	core_corner: float = 0.6
	#: Spacing of the columns of the handle surface.
	column: float = 0.06
	#: Steps of the rounding beside a part line.
	part_steps: int = 4
	#: Steps of a corner of the section.
	corner_steps: int = 32
	#: Steps of a corner of the trigger recess.
	recess_steps: int = 8
	#: Steps of the rounding toward the barrel and the battery.
	edge_steps: int = 6
	#: How far the core reaches below the handle, into the battery.
	core_drop: float = 0.2
	#: How far the core reaches above the underside of the barrel, into it.
	core_rise: float = 0.6
	#: Edge radius of the core.
	core_edge: float = 0.02


#: Handle.
HANDLE = HandleDimensions()


@dataclass(frozen=True)
class TriggerDimensions:
	"""The orange trigger and the black recess it travels in."""

	#: Bottom and top of the trigger.
	span: tuple[float, float] = (-5.95, -3.25)
	#: Width across at the bottom and at the top.
	width: tuple[float, float] = (1.34, 1.7)
	#: Position of the front, one travel ahead of the handle.
	front: float = 5.8
	#: Depth of the finger dish along the height, at the sides of the face.
	hollow: float = 0.17
	#: Extra depth of the dish in the middle of the width.
	cup: float = 0.09
	#: Radius of the rounding over the top and bottom ends.
	end_radius: float = 0.3
	#: Radius of the two edges between the face and the sides.
	edge: float = 0.24
	#: Radius left on those edges where the ends round over.
	back_edge: float = 0.02
	#: How far the back reaches into the floor of the recess.
	seat: float = 0.01
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 45.0
	#: Steps across the face.
	face_steps: int = 24
	#: Steps of each edge between the face and a side.
	corner_steps: int = 10
	#: Steps of the rounding at each end.
	end_steps: int = 12
	#: Steps up the height between the two roundings.
	height_steps: int = 40
	#: Gap between trigger and recess.
	gap: float = 0.08
	#: Corner radius of the recess.
	recess_corner: float = 0.22
	#: Width of the black chamfer below the recess.
	lip: float = 0.07
	#: Width of the black chamfer beside the recess, wider because the trigger hides part of it.
	side_lip: float = 0.13


#: Trigger.
TRIGGER = TriggerDimensions()


@dataclass(frozen=True)
class ReverseDimensions:
	"""Round button through the handle that sets the direction."""

	#: Position along the bore and height.
	position: tuple[float, float] = (8.95, -3.5)
	#: Radius of the button.
	radius: float = 0.36
	#: Distance each end stands out of the handle.
	proud: float = 0.17
	#: Edge radius of the ends.
	edge: float = 0.08
	#: Width of the gap around the button.
	gap: float = 0.07
	#: Segments round the gap.
	gap_segments: int = 64


#: Direction button.
REVERSE = ReverseDimensions()


@dataclass(frozen=True)
class BatteryDimensions:
	"""Battery: off-white upper part, black lower part, charge dots and release button."""

	#: Middle of the battery along the bore. The handle sits toward its rear third.
	center_x: float = 7.0
	#: Length along the bore and width across.
	plan: tuple[float, float] = (8.8, 5.0)
	#: Corner radius seen from above.
	corner: float = 0.9
	#: Edge radius.
	edge: float = 0.25
	#: Edge radius on both sides of the shadow gap.
	gap_edge: float = 0.05
	#: Bottom and top of the black part.
	lower_span: tuple[float, float] = (-14.5, -12.3)
	#: Bottom and top of the off-white part.
	upper_span: tuple[float, float] = (-12.24, -11.34)
	#: Distance of the print and the dots from the middle of a flank to its ends.
	content_half: float = 3.45
	#: Height of the print and the dots.
	content_z: float = -13.4
	#: The printed voltage.
	label: str = "18 V"
	#: Cap height of the voltage.
	label_height: float = 0.55
	#: Radius of a charge dot.
	dot_radius: float = 0.14
	#: Distance between charge dots.
	dot_pitch: float = 0.45
	#: Charge dots, and how many of them are lit.
	dots: tuple[int, int] = (4, 3)
	#: Width and height of the release button on the front face.
	release: tuple[float, float] = (1.9, 0.9)
	#: Corner radius of the release button.
	release_corner: float = 0.2
	#: Distance the release button stands out.
	release_proud: float = 0.06
	#: Width of the groove around the release button.
	release_groove: float = 0.07
	#: Width of the frame that walls the groove, and how far it stands out.
	release_frame: tuple[float, float] = (0.09, 0.045)
	#: Inset of the black core seen through the shadow gap.
	core_inset: float = 0.08
	#: How far the core reaches into the two parts.
	core_reach: float = 0.1
	#: Edge radius of the core.
	core_edge: float = 0.02
	#: Segments round a charge dot.
	dot_segments: int = 48
	#: How far the release button and its frame start behind the front face.
	release_sink: float = 0.1
	#: Edge radius of their hidden backs.
	release_back_edge: float = 0.01
	#: Edge radius of the face of the release button.
	release_edge: float = 0.04
	#: Height of the floor of the groove above the front face.
	groove_floor: float = 0.005
	#: Radius of the inner lip of the frame.
	groove_lip: float = 0.012


#: Battery.
BATTERY = BatteryDimensions()

# The turn passes the chuck in front of the camera and ends on the other flank.
_HERO = Shot(
	azimuth_deg=30.0,
	elevation_deg=8.0,
	roll_deg=24.0,
	focal_mm=120.0,
	framing=Fit(margin=0.03, sweep_deg=120.0, steps=48, center_first_pose=True),
	resolution=(2000, 1800),
	# A card that models the handle and one that runs a soft highlight along the chuck.
	panel_gains=(("front-card", 0.75), ("chuck-card", 1.0), ("fill-card", 4.2), ("accent-card", 2.0)),
	# The front card would burn out the white barrel as it turns, so it only lights what hangs below.
	panel_links=(
		("front-card", ("handle", "battery", "trigger")),
		("fill-card", ("barrel", "handle-near", "handle-far", "battery-upper")),
		("accent-card", ("trigger",)),
	),
)

#: Camera setups of the drill, by shot name.
DRILL_SHOTS = MappingProxyType(
	{
		# Page opening.
		"hero": _HERO,
		# Scroll driven turn. Frame zero matches the hero.
		"turntable": replace(_HERO, turn_sweep_deg=120.0, frame_count=48),
		# Form study under the hero camera.
		"clay": replace(_HERO, clay=True),
	}
)
