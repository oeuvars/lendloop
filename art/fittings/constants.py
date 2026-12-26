"""Dimensions of the shared parts. Units are cm."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class LeadDimensions:
	"""A black mains lead: strain relief, cable and a two pin plug."""

	#: Radius of the collar of the strain relief against the tool.
	collar_radius: float = 0.95
	#: Length of the collar.
	collar_length: float = 0.35
	#: Edge radius of the collar.
	collar_edge: float = 0.08
	#: How far the collar is sunk into the tool.
	collar_root: float = 0.1
	#: Radius of the sleeve where its taper starts.
	relief_root: float = 0.78
	#: Radius of the sleeve where its taper ends.
	relief_tip: float = 0.5
	#: Length of the taper.
	relief_length: float = 2.2
	#: Edge radius of the end of the sleeve.
	relief_edge: float = 0.06
	#: Grooves cut round the taper.
	grooves: int = 5
	#: Width of a groove.
	groove_width: float = 0.16
	#: Depth of a groove.
	groove_depth: float = 0.09
	#: Radius of the edges of a groove.
	groove_edge: float = 0.035
	#: Radius of the cable.
	cable_radius: float = 0.36
	#: Distance between the cross sections of the cable.
	cable_spacing: float = 0.1
	#: How far each end of the cable runs into the sleeve and the plug.
	cable_bite: float = 0.3
	#: Radius of the neck of the plug.
	neck_radius: float = 0.6
	#: Length of the neck.
	neck_length: float = 1.2
	#: Grip rings round the neck.
	rings: int = 4
	#: Width of a grip ring.
	ring_width: float = 0.15
	#: Height of a grip ring above the neck.
	ring_height: float = 0.07
	#: Radius of the edges of a grip ring.
	ring_edge: float = 0.03
	#: Edge radius where the neck turns into the cone.
	cone_edge: float = 0.1
	#: Length of the cone from the neck to the rim.
	cone_length: float = 1.5
	#: Radius of the rim.
	plug_radius: float = 1.7
	#: Length of the rim.
	rim_length: float = 1.2
	#: Edge radius where the cone meets the rim.
	shoulder_edge: float = 0.15
	#: Edge radius of the face.
	face_edge: float = 0.12
	#: Inner and outer radius of the recessed ring in the face.
	recess_radii: tuple[float, float] = (1.15, 1.45)
	#: Depth of that ring.
	recess_depth: float = 0.1
	#: Radius of its edges.
	recess_edge: float = 0.03
	#: Radius of a pin.
	pin_radius: float = 0.22
	#: Length of a pin beyond the face.
	pin_length: float = 1.9
	#: Distance between the middles of the pins.
	pin_spacing: float = 1.9
	#: Radius of the rounded tip of a pin.
	pin_tip: float = 0.2
	#: How far a pin is sunk into the plug.
	pin_root: float = 0.15
	#: Segments round a pin.
	pin_segments: int = 48
	#: Share of Z in a heading beyond which a frame takes X for its upright, as Z no longer can.
	steepest: float = 0.9


#: The mains lead.
LEAD = LeadDimensions()


@dataclass(frozen=True)
class CoilSettings:
	"""How the turns of a coil are laid. Angles are degrees round the coil."""

	#: Distance between the middles of neighbouring places, in cable diameters.
	pitch: float = 1.01
	#: Angle over which the line steps from one place to the next.
	step_deg: float = 60.0
	#: How much sooner than a full turn after the last one a step within a layer begins, as a range.
	shift_deg: tuple[float, float] = (6.0, 26.0)
	#: The same for a step up to the next layer. More than the step itself, or the turn that follows is met.
	climb_shift_deg: tuple[float, float] = (64.0, 74.0)
	#: Shortest run of the last turn in its place before the line goes out.
	tail_deg: float = 90.0
	#: Angle over which the line crosses the top layer and leaves the ring.
	leave_run_deg: float = 110.0
	#: Shares of that angle by which the line has risen over the layer and at which it starts to sink again.
	leave_climb: tuple[float, float] = (0.3, 0.75)
	#: Share of its rise that it has given up where it goes out.
	leave_dip: float = 0.3
	#: Share of X in a heading beyond which Y is taken for the coil's first axis.
	steepest: float = 0.9
	#: Most that the radius of a turn is off, as a share of the mean radius.
	radius_off: float = 0.02
	#: Most that a turn lies high, as a share of the cable diameter.
	height_off: float = 0.1
	#: Step between the points that are tested against each other.
	sample_deg: float = 3.0
	#: Every how many of those points one becomes a knot of the line.
	knot_every: int = 5
	#: Share of the cable diameter that two turns may sink into each other before they are pushed apart.
	sink: float = 0.04
	#: Length of line, in cable diameters, within which two points belong to one stretch and are not tested.
	neighbourhood: float = 3.0
	#: Most rounds of pushing apart.
	rounds: int = 400
	#: Width, in points, over which a push is spread along the line.
	spread: float = 2.5
	#: Widths of that spread to each side after which a push counts no more.
	spread_reach: float = 3.0
	#: Depth, as a share of the cable diameter, under which two turns count as apart.
	settled: float = 0.002
	#: Difference of two distances, as a share of the pitch, under which they count as the same.
	alike: float = 0.01
	#: Step of the fixed series that the unevenness is drawn from, the golden ratio less one.
	series: float = 0.6180339887498949


#: How the turns of a coil are laid.
COIL = CoilSettings()


@dataclass(frozen=True)
class WheelDimensions:
	"""What every wheel shares.

	Most measures are shares of another measure of the same wheel, so that a small
	wheel is built like a large one. Each says of what. Half width means half the
	width of the tyre, and positions along the axle count from the middle of the wheel.
	"""

	#: Position of the sides of the tyre where it meets the disc, of the half width.
	bead: float = 0.85
	#: How far the tyre reaches under the rim of the disc, of the width.
	seam: float = 0.02
	#: Height above the disc at which the sidewall stands upright, of the height of the tyre.
	sidewall: float = 0.2
	#: Radius of the edges of the bead and where the sidewall turns upright, of the half width.
	bead_edge: float = 0.2
	#: How far the shoulders fall below the middle of the tread, of the width times the roundness.
	crown: float = 0.07
	#: Longest step across the tyre, fine enough for the grooves, of the width.
	section_step: float = 0.018
	#: Width of the band of the tread that the grooves are spread over, of the width.
	groove_band: float = 0.66
	#: Width of the floor of a groove, of the width.
	groove_floor: float = 0.035
	#: Width of the mouth of a groove, of the width.
	groove_mouth: float = 0.1
	#: Depth of a groove, of the width.
	groove_depth: float = 0.055
	#: Position along the axle where the gaps between blocks begin, of the half width.
	block_from: float = 0.42
	#: Position from which the gaps have their full depth, of the half width.
	block_full: float = 0.54
	#: How far down the tyre the gaps reach, of the height of the tyre.
	block_reach: float = 0.27
	#: Depth of a gap between two blocks, of the width.
	block_depth: float = 0.048
	#: Share of the pitch of the blocks that a gap takes.
	gap: float = 0.28
	#: Share of the pitch over which each side of a gap turns down, which eases its edges.
	gap_ease: float = 0.07
	#: Segments round the tyre in the pitch of one block.
	block_segments: int = 16
	#: Position of the face of the rim of the disc along the axle, of the half width.
	lip: float = 0.74
	#: Position of the dished web of the disc along the axle, of the half width.
	web: float = 0.4
	#: Radius of the outer edges of the rim, of the half width.
	rim_edge: float = 0.1
	#: Outer radius of the flat web, of the radius of the disc.
	web_radius: float = 0.74
	#: Radius at which the dish starts to rise from the web, of the radius of the disc.
	dish_foot: float = 0.76
	#: Radius at which the dish reaches the face of the rim, of the radius of the disc.
	dish_head: float = 0.87
	#: Radius of the bends of the dish, of the radius of the disc.
	dish_bend: float = 0.05
	#: Radius of the hub, of the radius of the disc.
	hub_radius: float = 0.32
	#: Radius of the fillet at the foot of the hub, of the radius of the disc.
	hub_foot: float = 0.06
	#: Position of the face of the hub along the axle, of the half width.
	hub_face: float = 0.74
	#: Radius of the edge of the hub, of the half width.
	hub_edge: float = 0.12
	#: Radius of the cap, of the radius of the disc.
	cap_radius: float = 0.21
	#: How far the cap stands out of the hub, of the radius of the cap.
	cap_rise: float = 0.45
	#: Radius of the edge of the cap, of the radius of the cap.
	cap_edge: float = 0.18
	#: Radius of the dome of the cap, of the radius of the cap.
	cap_dome: float = 2.2
	#: Width and depth of the chamfer at the lip of a hole, of the half width.
	hole_lip: float = 0.09
	#: Depth of a hole, of the position of the web, so that the holes of the two faces stay apart.
	hole_depth: float = 0.85
	#: How far a part is sunk into the face it stands on, of the half width.
	root: float = 0.06
	#: Angle of the valve from upright, toward the front of a wheel on the near side (degrees).
	valve_angle_deg: float = 40.0
	#: Distance of the valve from the axle, of the radius of the disc.
	valve_radius: float = 0.64
	#: Radius of the stem of the valve, of the width.
	stem_radius: float = 0.07
	#: How far the stem reaches beyond the face of the rim, of the half width.
	stem_reach: float = 0.14
	#: Radius of the cap of the valve, of the width.
	valve_cap_radius: float = 0.09
	#: Length of the cap of the valve, of the half width.
	valve_cap_length: float = 0.2
	#: Radius of the edges of the stem and the cap of the valve, of the width.
	valve_edge: float = 0.018
	#: Segments round the valve.
	valve_segments: int = 48


#: What every wheel shares.
WHEEL = WheelDimensions()


@dataclass(frozen=True)
class TriggerDimensions:
	"""The orange paddle under the bar of a hand grip, and the black surround it leaves the bar through."""

	#: How far it runs up into the bar.
	root: float = 0.6
	#: Corner radius of the two lower corners, seen from the side.
	corner: float = 0.45
	#: Corner radius of the corners buried in the bar.
	buried: float = 0.2
	#: Where the underside rises to between its ends, as a share of the way from front to rear.
	dish_at: float = 17 / 36
	#: How far the underside rises there, above the lower corners.
	dish_rise: float = 0.36
	#: Radius of the shallow dish for two fingers.
	dish_radius: float = 5.0
	#: Radius that rolls the long edges.
	roll: float = 0.3
	#: Size of a cell of its mesh.
	cell: float = 0.045
	#: How much wider the surround is on every side.
	margin: float = 0.09
	#: How far the surround stands below the bar.
	proud: float = 0.035
	#: Corner radius of the surround in plan.
	surround_corner: float = 0.5
	#: How far the rim of the surround runs up into the bar.
	rim: float = 0.12
	#: Rows and columns of the surround's mesh.
	grid: tuple[int, int] = (80, 160)
	#: How far above the underside the surround looks for the bar, which has to be solid there.
	reach: float = 1.4
	#: Halvings that find how high the surround lies under the bar.
	bisections: int = 40
	#: Step either side of a point that gives the surround its normal there.
	probe: float = 0.0045


#: What every trigger shares.
TRIGGER = TriggerDimensions()


@dataclass(frozen=True)
class RivetDimensions:
	"""What every button head shares. Each measure is a share of the radius of its head."""

	#: How far a head stands out of its face.
	rise: float = 0.45
	#: Radius of the edge of a head.
	edge: float = 0.19
	#: Radius of the dome of a head.
	dome: float = 2.5
	#: How far a head is sunk into its face.
	root: float = 0.12


#: What every button head shares.
RIVET = RivetDimensions()


@dataclass(frozen=True)
class GripDimensions:
	"""What every grip shares. Each measure is a share of the radius of its grip."""

	#: Radius of a free end.
	end_round: float = 0.71
	#: Radius of the edge at the start, and at a far end that is not free.
	root_edge: float = 0.19
	#: Distance from the start to the first groove.
	groove_start: float = 0.96
	#: Distance between grooves.
	groove_pitch: float = 0.73
	#: Width of a groove.
	groove_width: float = 0.26
	#: Depth of a groove.
	groove_depth: float = 0.14
	#: Radius of the edges of a groove.
	groove_edge: float = 0.062


#: What every grip shares.
GRIP = GripDimensions()


@dataclass(frozen=True)
class KnobDimensions:
	"""What every hand knob shares, the hollows round its rim. A hand is one size, so these are in cm."""

	#: Number of hollows for the fingers.
	hollows: int = 8
	#: Depth of a hollow. It cuts to its full depth from this far inside the rim.
	hollow_depth: float = 0.07
	#: Share of its pitch that a hollow takes.
	hollow_share: float = 0.93
	#: Segments round the knob in the pitch of one hollow.
	hollow_segments: int = 24


#: What every hand knob shares.
KNOB = KnobDimensions()


@dataclass(frozen=True)
class ScrewDimensions:
	"""What every button head screw shares. Each length is a share of the radius of its head unless it says cm."""

	#: Height of the head above its seat.
	height: float = 3 / 8
	#: Radius of the edge of the head.
	edge: float = 11 / 48
	#: How far the head reaches into what it sits on.
	sink: float = 1 / 6
	#: Radius of the edge of the hidden underside (cm). The smallest that leaves no empty faces.
	foot_edge: float = 0.005
	#: Corners of the recess.
	socket_corners: int = 6
	#: Distance from the middle to each corner of the recess.
	socket: float = 25 / 48
	#: Radius of each corner of the recess.
	socket_corner: float = 1 / 16
	#: Depth of the recess.
	socket_depth: float = 1 / 4
	#: Radius of the lip of the recess.
	socket_lip: float = 1 / 24
	#: Segments around the head.
	segments: int = 48


#: What every button head screw shares.
SCREW = ScrewDimensions()


@dataclass(frozen=True)
class BatteryDimensions:
	"""What every battery block shares. They are the measures of the drill's block in its cm."""

	#: Corner radius seen from above.
	corner: float = 0.9
	#: Edge radius.
	edge: float = 0.25
	#: Edge radius on both sides of the shadow gap.
	gap_edge: float = 0.05
	#: Width of the shadow gap between the two parts.
	gap: float = 0.06
	#: Inset of the black core seen through the gap.
	core_inset: float = 0.08
	#: How far the core reaches into what lies on both sides of the gap.
	core_reach: float = 0.1
	#: Edge radius of the core.
	core_edge: float = 0.02
	#: How far the print and the dots keep from the ends of a flank.
	content_inset: float = 0.95
	#: Height of the print and the dots over the underside.
	content_rise: float = 1.1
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
	#: Segments round a charge dot.
	dot_segments: int = 48
	#: Width and height of the release button on the end face.
	release: tuple[float, float] = (1.9, 0.9)
	#: Corner radius of the release button.
	release_corner: float = 0.2
	#: Distance the release button stands out.
	release_proud: float = 0.06
	#: Width of the groove round the release button.
	release_groove: float = 0.07
	#: Width of the frame that walls the groove, and how far it stands out.
	release_frame: tuple[float, float] = (0.09, 0.045)
	#: How far the button and its frame start behind the end face.
	release_sink: float = 0.1
	#: Edge radius of their hidden backs.
	release_back_edge: float = 0.01
	#: Edge radius of the face of the button.
	release_edge: float = 0.04
	#: Height of the floor of the groove above the end face.
	groove_floor: float = 0.005
	#: Radius of the inner lip of the frame.
	groove_lip: float = 0.012


#: What every battery block shares.
BATTERY = BatteryDimensions()


@dataclass(frozen=True)
class GrilleDimensions:
	"""What every grille shares."""

	#: What the field of the holes gives behind the plane Y zero, where no hole is cut. Any clearly positive number.
	far_side: float = 1.0


#: What every grille shares.
GRILLE = GrilleDimensions()
