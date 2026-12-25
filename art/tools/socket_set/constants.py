"""Dimensions and camera shots of the socket set.

Units are cm. The rail stands on Z zero and runs along X with its printed face
toward -Y. The sockets stand on it in rising sizes toward +X, and the ratchet
rests on an extension bar at the +X end with its handle running back toward -X.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from materials.types import Falloff
from shared_types import Fit, Shot

from .types import Station


@dataclass(frozen=True)
class RailDimensions:
	"""The off-white rail, the seats in its top and the printed sizes."""

	#: Length along X.
	length: float = 25.0
	#: Depth along Y.
	depth: float = 3.2
	#: Height.
	height: float = 2.0
	#: Edge radius of the bottom.
	bottom_edge: float = 0.25
	#: Edge radius of the top, small enough to leave room for the seat of the largest socket.
	top_edge: float = 0.15
	#: Radius of the four vertical corners.
	corner: float = 0.6
	#: Depth of a seat.
	seat_depth: float = 0.22
	#: Dark gap between a seat and what stands in it.
	seat_gap: float = 0.045
	#: Radius of the lip of a seat.
	seat_lip: float = 0.02
	#: Segments round a seat.
	seat_segments: int = 128
	#: Cap height of the printed sizes.
	label_height: float = 0.34
	#: Height of the baseline all sizes share.
	baseline: float = 1.1

	@property
	def seat_floor(self) -> float:
		"""Height of the feet of everything that stands in a seat."""
		return self.height - self.seat_depth


#: The rail.
RAIL = RailDimensions()


@dataclass(frozen=True)
class SocketDimensions:
	"""The nine sockets and the features they share."""

	#: Sizes across the flats (mm), left to right.
	sizes: tuple[int, ...] = (8, 10, 11, 12, 13, 14, 16, 17, 19)
	#: Outer diameter for each millimetre of size.
	diameter_ratio: float = 0.145
	#: Heights of the smallest and the largest socket. The others step evenly between them.
	heights: tuple[float, float] = (2.4, 3.2)
	#: Space between the rail end and the first socket.
	margin: float = 0.75
	#: Space between neighbouring sockets.
	spacing: float = 0.45
	#: Distance from the printed face back to the front of every socket.
	front_inset: float = 0.225
	#: Chamfer of the outer edges at the foot and the mouth.
	chamfer: float = 0.08
	#: Radius of the edge where the chamfer at the foot meets the wall.
	foot_edge: float = 0.02
	#: Radius of the edges of the groove.
	groove_edge: float = 0.012
	#: Radius of the edge where the wall meets the chamfer at the mouth.
	shoulder_edge: float = 0.03
	#: Radius of the edge where the chamfer meets the face of the mouth.
	mouth_edge: float = 0.015
	#: Radius of the edge between the face of the mouth and the countersink.
	countersink_edge: float = 0.01
	#: Distance within which two lengths count as the same.
	slack: float = 1e-3
	#: Distance within which a profile radius counts as the six point outline.
	outline_slack: float = 1e-9
	#: Height of the groove above the top of the rail, the same on every socket and on the bar.
	groove_height: float = 0.95
	#: Width and depth of the groove.
	groove: tuple[float, float] = (0.09, 0.05)
	#: Depth of the opening below the mouth.
	cavity_depth: float = 1.1
	#: Width of the countersink of the opening beyond its corners.
	countersink: float = 0.035
	#: Height of the countersink.
	countersink_depth: float = 0.08
	#: Segments around a socket. A multiple of 6 puts a column on every corner of the opening.
	segments: int = 192
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 30.0

	@property
	def stations(self) -> tuple[Station, ...]:
		"""The row with equal gaps between neighbouring sockets and their fronts on one line."""
		low, high = self.heights
		stations = []
		left = -RAIL.length / 2 + self.margin
		for index, size in enumerate(self.sizes):
			radius = size * self.diameter_ratio / 2
			height = low + (high - low) * index / (len(self.sizes) - 1)
			y = -RAIL.depth / 2 + self.front_inset + radius
			stations.append(Station(size=size, x=left + radius, y=y, radius=radius, height=height))
			left += 2 * radius + self.spacing
		return tuple(stations)


#: The sockets.
SOCKETS = SocketDimensions()

@dataclass(frozen=True)
class SteelBands:
	"""One light and one dark band down a turned part, which the even room light does not draw."""

	#: (share of the diameter from the left, reflectance) pairs.
	stops: tuple[tuple[float, float], ...] = (
		(0.0, 0.40),
		(0.12, 0.42),
		(0.22, 0.88),
		(0.32, 0.88),
		(0.46, 0.44),
		(0.60, 0.36),
		(0.70, 0.13),
		(0.80, 0.13),
		(0.90, 0.42),
		(1.0, 0.40),
	)
	#: Reflectance of the chamfers that face up.
	crest: float = 0.55
	#: Reflectance of the edges that face down.
	trough: float = 0.4
	#: Height far above and below the model. It holds the vertical part of the ramp still.
	reach: float = 1000.0

	def across(self, x: float, radius: float) -> Falloff:
		"""The bands laid across a part that stands upright at x."""
		# The height takes up the middle of the ramp's two halves, so the diameter spans the middle half.
		stops = tuple((0.25 + share / 2, level) for share, level in self.stops)
		return Falloff(
			bright=(x - radius, self.reach),
			dim=(x + radius, -self.reach),
			stops=((0.0, self.stops[0][1]), *stops, (1.0, self.stops[-1][1])),
			crest=self.crest,
			trough=self.trough,
		)


#: The light and the dark band of the steel.
STEEL_BANDS = SteelBands()

#: Steel inside an opening, which sees little of the room.
CAVITY_SHADE = Falloff(
	bright=(0.0, 1.0),
	dim=(1.0, 0.0),
	stops=((0.0, 0.16), (1.0, 0.16)),
	crest=0.05,
	trough=0.16,
)


@dataclass(frozen=True)
class ExtensionDimensions:
	"""The upright bar that carries the ratchet."""

	#: Height from its foot to the underside of the ratchet head.
	height: float = 7.0
	#: Radius of the sleeve at the foot and the coupler at the top.
	collar_radius: float = 0.68
	#: Radius of the shaft between them.
	shaft_radius: float = 0.46
	#: Height of the sleeve at the foot.
	foot_length: float = 1.7
	#: Height of the coupler at the top.
	coupler_length: float = 1.2
	#: Edge radius of the collars.
	edge: float = 0.07
	#: Radius where a collar runs into the shaft.
	root: float = 0.16


#: Extension bar.
EXTENSION = ExtensionDimensions()


@dataclass(frozen=True)
class HeadDimensions:
	"""The round ratchet head and its direction selector."""

	#: Radius of the head.
	radius: float = 1.7
	#: Height of the head.
	height: float = 1.5
	#: Edge radius of the head.
	edge: float = 0.22
	#: Segments round the head.
	segments: int = 192
	#: Segments round the dial and its seat.
	dial_segments: int = 160
	#: Radius of the lip of the seat of the dial.
	seat_lip: float = 0.03
	#: Edge radii of the underside and the face of the dial.
	dial_edges: tuple[float, float] = (0.01, 0.04)
	#: How far the lever is sunk into the dial.
	lever_root: float = 0.02
	#: Edge radius of the underside of the lever.
	lever_back_edge: float = 0.005
	#: Gap between the extension bar and the head.
	gap: float = 0.07
	#: Radius of the black selector dial, flush in the head.
	dial_radius: float = 1.15
	#: Gap round the dial.
	dial_gap: float = 0.045
	#: Depth of the seat of the dial.
	dial_depth: float = 0.2
	#: Length and width of the lever across the dial.
	lever: tuple[float, float] = (2.1, 0.56)
	#: Height of the lever above the dial.
	lever_height: float = 0.35
	#: Edge radius of the lever top.
	lever_edge: float = 0.1
	#: Turn of the lever from the handle, toward one of its two directions (degrees).
	lever_deg: float = 32.0

	@property
	def x(self) -> float:
		"""Position of the axis, so that the head ends where the rail ends."""
		return RAIL.length / 2 - self.radius

	@property
	def y(self) -> float:
		"""Position across the rail, on the same front line as the sockets."""
		return -RAIL.depth / 2 + SOCKETS.front_inset + EXTENSION.collar_radius

	@property
	def base(self) -> float:
		"""Height of the underside."""
		return RAIL.seat_floor + EXTENSION.height + self.gap

	@property
	def middle(self) -> float:
		"""Height of the middle, which is also the axis of the handle."""
		return self.base + self.height / 2


#: Ratchet head.
HEAD = HeadDimensions()


@dataclass(frozen=True)
class HandleDimensions:
	"""The steel neck, the ferrule and the black handle. Distances run from the axis of the head."""

	#: Radius of the neck.
	neck_radius: float = 0.56
	#: How far the neck starts inside the head.
	neck_root: float = 0.2
	#: How far the neck runs on into the ferrule.
	neck_overlap: float = 0.05
	#: Where the neck ends and the ferrule starts.
	start: float = 3.0
	#: Length of the steel ferrule.
	ferrule: float = 0.35
	#: Edge radius of both sides of the seams at the ferrule and at the cap.
	seam_edge: float = 0.035
	#: Length of the knurled band next to the ferrule.
	knurl_length: float = 1.3
	#: Number of knurl teeth.
	knurl_teeth: int = 36
	#: Depth of a knurl tooth.
	knurl_depth: float = 0.065
	#: Length of the aluminium cap on the free end.
	cap_length: float = 0.95
	#: Flat end of the handle, above the gap between the 12 and the 13.
	end: float = 15.0
	#: Radius of the handle.
	radius: float = 0.85
	#: Radius of the edge of the free end.
	edge: float = 0.2


#: Neck and handle.
HANDLE = HandleDimensions()

#: Camera setups of the set, by shot name.
SOCKET_SHOTS = MappingProxyType(
	{
		# Square to the printed face, so the rail keeps one height and each size stays under its socket.
		"hero": Shot(
			azimuth_deg=0.0,
			elevation_deg=22.0,
			roll_deg=0.0,
			focal_mm=240.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(2200, 916),
			# Turns the rig until the low card stands straight ahead.
			rig_azimuth_deg=-38.0,
			# Only the sky and the low card, which stands straight ahead, light the printed face, so
			# that it keeps one tone from end to end.
			panel_gains=(
				("key", 0.95),
				("overhead", 0.0),
				("flank-card", 2.5),
				("far-card", 2.0),
				("under-card", 3.2),
				("front-card", 1.5),
			),
			panel_links=(
				("front-card", ("rail", "label")),
				("under-card", ("socket", "extension", "ratchet", "selector")),
				("key", ("socket", "extension", "ratchet", "selector")),
				("flank-card", ("socket", "extension", "ratchet", "selector")),
				("far-card", ("socket", "extension", "ratchet", "selector")),
			),
		),
	}
)
