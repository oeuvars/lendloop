"""Dimensions, layout and camera shots of the ratchet and sockets.

Units are cm. Sockets stand on Z zero in a row along X, growing toward +X. The
ratchet lies behind them in the XZ plane with its head raised at +X, and its
drive faces -Y.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from types import MappingProxyType

from shared_types import Shot, Window


@dataclass(frozen=True)
class SocketDimensions:
	"""The seven sockets and the features they share."""

	#: Sockets as (size in mm, outer radius, height, x, y, size cap height, turn of the size mark in degrees).
	#: They stand on a shallow arc, with the 10 and the 15 half a socket forward.
	row: tuple = (
		(8, 0.650, 2.60, -6.400, 0.75, 0.34, 0.0),
		(10, 0.750, 2.75, -5.150, -0.75, 0.36, -18.0),
		(12, 0.875, 2.90, -3.100, 0.25, 0.38, 14.0),
		(13, 0.950, 3.05, -1.100, 0.05, 0.40, 0.0),
		(15, 1.075, 3.30, 0.650, -1.45, 0.42, 22.0),
		(17, 1.225, 3.55, 2.900, 0.15, 0.44, -16.0),
		(19, 1.375, 3.80, 5.650, 0.65, 0.46, 10.0),
	)
	#: Radius of the drive end as a share of the outer radius.
	drive_ratio: float = 0.87
	#: Groove that holds the knurled band, along the axis.
	knurl_groove: tuple[float, float] = (0.62, 1.12)
	#: Height where the step toward the socket end starts.
	step_start: float = 1.24
	#: Height of the step.
	step_length: float = 0.14
	#: Groove that holds the black ring, along the axis.
	ring_groove: tuple[float, float] = (1.50, 1.62)
	#: Depth of the opening below the mouth.
	cavity_depth: float = 1.2
	#: Height of the chamfer at the mouth.
	mouth_chamfer: float = 0.1
	#: Spacing of the knurl teeth around the band.
	tooth_pitch: float = 0.085
	#: Segments around a socket. A multiple of 24 puts a column on every corner of the opening.
	segments: int = 192
	#: Edges sharper than this stay hard, low enough to keep the inner corners of the opening (degrees).
	crease_deg: float = 22.0


#: The seven sockets.
SOCKETS = SocketDimensions()


@dataclass(frozen=True)
class RatchetDimensions:
	"""Placement and sizes of the ratchet. Distances along it start at the end cap."""

	#: Tip of the end cap, below the edge of the frame.
	end: tuple[float, float, float] = (-8.2, 2.9, -0.8)
	#: Middle of the head.
	head: tuple[float, float, float] = (7.3, 2.9, 8.9)
	#: Extent of the ribbed grip.
	grip_span: tuple[float, float] = (1.1, 8.3)
	#: Radius of the grip at its ends and at its swell.
	grip_radius: tuple[float, float] = (1.03, 1.14)
	#: Ribs around the grip.
	rib_count: int = 40
	#: Depth of the groove between ribs.
	rib_depth: float = 0.07
	#: Shank half widths as (distance from the end cap, or from the head when negative, half width in the plane,
	#: half thickness). The last keys flare into the forged neck.
	shank: tuple = (
		(9.49, 0.62, 0.62),
		(9.85, 0.60, 0.60),
		(10.35, 0.44, 0.44),
		(11.2, 0.42, 0.42),
		(-4.2, 0.385, 0.385),
		(-3.0, 0.40, 0.40),
		(-2.4, 0.52, 0.48),
		(-1.9, 0.72, 0.62),
		(-1.45, 0.94, 0.71),
		(-1.0, 1.18, 0.70),
	)
	#: Radius of the head.
	head_radius: float = 1.7
	#: Half thickness of the head.
	head_half_depth: float = 0.75
	#: Radius of the recess in the drive face.
	recess_radius: float = 1.29
	#: Radius of the face plate in the recess.
	plate_radius: float = 1.25
	#: Direction of the selector lever, from +X toward +Z (degrees).
	lever_deg: float = 122.0
	#: Turn of the square drive, in line with the handle (degrees).
	drive_deg: float = 32.0
	#: Side of the square drive.
	drive_size: float = 0.95
	#: Extent of the square drive, outward from the middle of the head.
	drive_span: tuple[float, float] = (1.14, 1.78)
	#: Radius of the ball detent.
	ball_radius: float = 0.13
	#: Face plate screws as angles (degrees).
	screw_degs: tuple[float, float] = (32.0, 212.0)
	#: Distance of the screws from the middle.
	screw_orbit: float = 0.98
	#: Radius of a screw head.
	screw_radius: float = 0.13
	#: Printed direction arrow as (radius, start, end) with angles in degrees.
	arrow: tuple[float, float, float] = (1.02, 257.0, 347.0)


#: The ratchet.
RATCHET = RatchetDimensions()

_HERO = Shot(
	azimuth_deg=8.0,
	elevation_deg=11.0,
	roll_deg=0.0,
	focal_mm=135.0,
	# The lower edge of the frame crosses the sockets at about Z 0.45.
	framing=Window(target=(0.05, 0.0, 6.13), width=18.6, focus=(0.0, 0.0, 3.0)),
	resolution=(2000, 1200),
)

#: Camera setups of the set, by shot name.
SOCKET_SHOTS = MappingProxyType(
	{
		# Closing section of the page.
		"hero": _HERO,
		# Circle crop of the mouths and size marks.
		"detail-sockets": Shot(
			azimuth_deg=20.0,
			elevation_deg=30.0,
			roll_deg=0.0,
			focal_mm=105.0,
			framing=Window(target=(-0.7, -0.5, 3.2), width=4.8, focus=(-1.6, -2.0, 2.8), aperture=0.8),
			resolution=(900, 900),
			backdrop=(0.006, 0.007, 0.009),
		),
		# Form study under the hero camera.
		"clay": replace(_HERO, clay=True),
	}
)
