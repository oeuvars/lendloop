"""Dimensions and camera shots of the torch.

Units are cm. The beam leaves toward -X from the lens face at X zero, Z is up and
the control plate faces -Y, tipped a little upward. Angles around the axis start
at -Y and grow upward.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class TubeDimensions:
	"""The battery tube, its control window and the printed rating."""

	#: Radius of the tube.
	radius: float = 1.8
	#: Where the smooth front of the tube ends and the part with the window starts.
	window_span: tuple[float, float] = (5.0, 14.3)
	#: Rear end of the off-white tube, at the part line before the end cap.
	end: float = 14.56
	#: Where the printed rating starts, as far behind the plate as the plate is behind the head.
	rating_x: float = 11.4
	#: Cap height of the printed rating.
	rating_height: float = 0.27
	#: The printed rating, two cells in series.
	rating: str = "2 x 1.5 V"


#: The battery tube.
TUBE = TubeDimensions()


@dataclass(frozen=True)
class CapDimensions:
	"""Black end cap over the batteries."""

	#: Front and rear of the cap.
	span: tuple[float, float] = (14.62, 15.6)
	#: Radius of the rounded end edge.
	edge: float = 0.25
	#: Radius of the edge at the part line, wide enough to carry a hairline of light.
	front_edge: float = 0.1
	#: Radius of the sphere that domes the end face.
	dome: float = 16.0
	#: Flat run behind the front edge.
	land: float = 0.1


#: Black end cap.
CAP = CapDimensions()


@dataclass(frozen=True)
class PartLine:
	"""The groove between two parts."""

	#: Depth of the groove below the surface.
	depth: float = 0.11
	#: Radius of the edges on both sides of the groove.
	edge: float = 0.018


#: The groove between two parts.
PART_LINE = PartLine()


@dataclass(frozen=True)
class RollSettings:
	"""Rounded edges of the parts that lie on the tube."""

	#: Steps round one edge.
	steps: int = 4


#: Rounded edges of the parts that lie on the tube.
ROLL = RollSettings()


@dataclass(frozen=True)
class HeadDimensions:
	"""Lamp head and the aluminium bezel in front of it."""

	#: Radius of the head and the bezel.
	radius: float = 2.5
	#: Front and rear of the bezel.
	bezel_span: tuple[float, float] = (0.0, 0.68)
	#: Where the off-white head starts, one part line behind the bezel.
	start: float = 0.72
	#: Where the 45 degree shoulder leaves the head. It meets the tube as far back as it drops.
	shoulder: float = 3.4
	#: Edge radius at the top of the shoulder.
	shoulder_edge: float = 0.07
	#: Edge radius where the shoulder meets the tube.
	shoulder_root: float = 0.04
	#: Edge radius of the front of the bezel.
	bezel_edge: float = 0.13
	#: Radius of the ledge in the bezel face.
	ledge_radius: float = 2.27
	#: Radius of the bore that holds the lens.
	bore_radius: float = 2.15
	#: Depth of the step from the bezel face down to the lens.
	lens_recess: float = 0.09
	#: Depth of the bore, past the rim of the reflector.
	bore_end: float = 0.5
	#: Radius of the edge at the bottom of the step to the lens.
	seat_edge: float = 0.015
	#: Radius of the edge at the corner of the ledge.
	ledge_edge: float = 0.012
	#: Radius of the edge where the ledge meets the face.
	face_edge: float = 0.02


#: Lamp head and bezel.
HEAD = HeadDimensions()


@dataclass(frozen=True)
class LensDimensions:
	"""Thick glass lens with a bevelled rim."""

	#: Room between the lens and the bore that holds it.
	play: float = 0.012
	#: Distance from the front face to the back face at the rim.
	thickness: float = 0.16
	#: Width of the 45 degree bevel round the front face.
	bevel: float = 0.09
	#: How far the middle of the front face stands ahead of its rim.
	dome: float = 0.08
	#: Steps of the domed face from the middle to the rim.
	steps: int = 24


#: The lens.
LENS = LensDimensions()


@dataclass(frozen=True)
class ReflectorDimensions:
	"""Parabolic reflector."""

	#: Position of the rim along the axis.
	rim_x: float = 0.3
	#: Radius at the rim.
	rim_radius: float = 2.06
	#: Position of the parabola vertex, the deepest point. It puts the focus near enough
	#: to the lens for the bulb to stand near the middle of the dish.
	vertex_x: float = 1.65
	#: Radius of the hole in the bottom that the lamp sits in.
	hole_radius: float = 0.3
	#: Steps of the parabola from the hole to the rim.
	steps: int = 64

	@property
	def focal_length(self) -> float:
		"""Distance from the vertex to the focus of the parabola that meets the rim."""
		return self.rim_radius**2 / (4 * (self.vertex_x - self.rim_x))


#: The reflector.
REFLECTOR = ReflectorDimensions()


@dataclass(frozen=True)
class BulbDimensions:
	"""Small screw bulb of a two cell torch, with its filament at the focus."""

	#: Radius of the glass globe.
	radius: float = 0.25
	#: Radius of the glass neck below the globe.
	neck_radius: float = 0.15
	#: Position where the glass ends and the screw base begins.
	base_front: float = 1.17
	#: Radius of the screw base.
	base_radius: float = 0.17
	#: Turns of thread on the base.
	threads: int = 4
	#: Depth of the thread.
	thread_depth: float = 0.025
	#: Radius of the collar the base screws into.
	collar_radius: float = 0.25
	#: Height of the collar above the bottom of the reflector.
	collar_height: float = 0.1
	#: Distance between the two posts.
	post_spread: float = 0.19
	#: Radius of a post.
	post_radius: float = 0.016
	#: Angle around the torch axis along which the posts stand apart (degrees).
	filament_angle_deg: float = 113.0
	#: Radius of the filament coil.
	coil_radius: float = 0.034
	#: Turns of the filament coil.
	coil_turns: int = 7
	#: Radius of the filament wire.
	wire_radius: float = 0.011
	#: Segments round the collar, the base and the glass.
	segments: int = 96
	#: Segments round a post.
	post_segments: int = 24
	#: Steps of the glass globe from its neck to its tip.
	globe_steps: int = 32
	#: How far inside the radius of the base the bore of the collar starts.
	collar_bite: float = 0.01
	#: Radius of the edge of the collar.
	collar_edge: float = 0.03
	#: How far the collar stops short of the bottom of the reflector.
	collar_seat: float = 0.02
	#: How far the flange of the collar reaches past the hole.
	flange_overlap: float = 0.03
	#: Radius of the edge of that flange.
	flange_edge: float = 0.015
	#: How far the flange runs behind the bottom of the reflector.
	flange_depth: float = 0.05
	#: Radius of the edge round the front of the screw base.
	base_edge: float = 0.02
	#: Radius of the edges of the thread.
	thread_edge: float = 0.012
	#: Where the groove of each turn starts and where it is deepest, as shares of the turn.
	thread_groove: tuple[float, float] = (0.45, 0.72)
	#: Radius of the edge of a post where it meets the filament.
	post_edge: float = 0.006
	#: How far a post runs into the base.
	post_root: float = 0.02


#: The bulb.
BULB = BulbDimensions()


@dataclass(frozen=True)
class PlateDimensions:
	"""Flat control plate milled into the tube, with its slider."""

	#: Angle around the axis that the plate faces (degrees). A multiple of one lathe segment.
	angle_deg: float = 22.5
	#: Front and rear of the plate. The front stands a plate width behind the shoulder.
	span: tuple[float, float] = (5.4, 10.6)
	#: Width across the tube.
	width: float = 1.3
	#: Corner radius seen from above.
	corner: float = 0.2
	#: How far the face stands proud of the tube.
	proud: float = 0.03
	#: Edge radius of the face.
	edge: float = 0.03
	#: Gap between the plate and the window in the tube.
	groove: float = 0.045
	#: Radius of the edge of the window.
	window_edge: float = 0.025
	#: Depth of the window floor below the surface of the tube.
	window_depth: float = 0.2
	#: Longest edge of the window outline, so it follows the tube.
	outline_spacing: float = 0.03
	#: How far the end edges lean back round the tube, as a share of the drop of its curve.
	#: It follows from the hero camera.
	lean: float = 0.89
	#: Depth of the slot the slider runs in, below the middle of the face.
	slot_depth: float = 0.17
	#: Radius of the lip of the slot.
	slot_lip: float = 0.02
	#: Clearance between the slider and the sides and ends of the slot.
	slot_clearance: float = 0.035
	#: Distance the slider moves from off to on.
	travel: float = 1.1
	#: Length and width of the slider.
	slider: tuple[float, float] = (1.4, 0.8)
	#: Corner radius of the slider seen from above.
	slider_corner: float = 0.12
	#: Height of the slider above the plate face.
	slider_height: float = 0.14
	#: Edge radius of the slider top.
	slider_edge: float = 0.06
	#: Number of grip lines cut into the slider.
	grip_lines: int = 3
	#: Distance between grip lines.
	grip_pitch: float = 0.2
	#: Width and length of a grip line.
	grip_line: tuple[float, float] = (0.055, 0.54)
	#: Depth of a grip line.
	grip_depth: float = 0.045
	#: Cap height of the labels.
	label_height: float = 0.25
	#: Distance from the start of an end zone to the left edge of its label.
	label_inset: float = 0.46


#: Control plate and slider.
PLATE = PlateDimensions()

#: Camera setups of the torch, by shot name.
TORCH_SHOTS = MappingProxyType(
	{
		# The torch lying diagonally with the lens turned toward the camera.
		"hero": Shot(
			azimuth_deg=44.0,
			elevation_deg=17.0,
			roll_deg=-24.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 1440),
			panel_gains=(("reflector-wall", 1.0), ("lens-card", 1.0), ("fill-card", 2.8), ("key", 1.05)),
			panel_links=(
				("reflector-wall", ("reflector", "lamp-envelope", "lens", "bezel")),
				("lens-card", ("lens",)),
				("fill-card", ("head", "tube")),
			),
		),
	}
)
