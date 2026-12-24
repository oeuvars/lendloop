"""Dimensions and camera shots of the tape measure.

Units are cm. The blade leaves the case toward -X, Z is up, the case stands on
Z zero and the dial faces -Y.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from types import MappingProxyType

from shared_types import Fit, Shot, Window


@dataclass(frozen=True)
class CaseDimensions:
	"""Black chassis band and the two aluminium cover plates."""

	#: Side silhouette of the chassis as (x, z, corner radius). The top rear corner is the large one.
	outline: tuple = ((-4.0, 0.0, 0.7), (4.0, 0.0, 0.9), (4.0, 8.0, 3.0), (-4.0, 8.0, 1.5))
	#: Half thickness of the chassis.
	chassis_half_depth: float = 1.78
	#: Edge radius of the chassis.
	chassis_bevel: float = 0.22
	#: Side silhouette of a cover plate.
	plate_outline: tuple = ((-3.62, 0.38, 0.6), (3.62, 0.38, 0.7), (3.62, 7.62, 2.65), (-3.62, 7.62, 1.2))
	#: Distance from the middle plane to the outer face of a plate.
	plate_face: float = 1.90
	#: Distance from the middle plane to the hidden face of a plate.
	plate_back: float = 1.40
	#: Radius of the rolled edge of a plate.
	plate_bevel: float = 0.34
	#: Gap between a plate and the recess it sits in.
	seam: float = 0.04
	#: Height of the middle of the thumb grip on the front end of the band.
	grip_z: float = 4.1
	#: Ridges of the thumb grip.
	grip_count: int = 14
	#: Distance between ridge centres.
	grip_pitch: float = 0.19
	#: Length of a ridge across the band.
	grip_length: float = 2.3
	#: Slotted screws on the front plate as (x, z, slot angle in radians).
	screws: tuple = ((-2.75, 1.30, 0.5), (2.75, 1.30, 2.2), (2.35, 6.30, 1.3))
	#: Radius of a screw head.
	screw_radius: float = 0.2
	#: Front plate lettering as (text, x, z, cap height).
	labels: tuple = (
		("CLASS II", -0.62, 6.68, 0.2),
		("19 mm", 1.08, 6.68, 0.2),
		("5 m", -0.78, 1.10, 0.42),
		("16 ft", 0.95, 1.10, 0.3),
	)


#: Black chassis band and cover plates.
CASE = CaseDimensions()


@dataclass(frozen=True)
class DialDimensions:
	"""Concentric feature on the front plate. Heights are measured outward from the plate face."""

	#: Middle of the dial as (x, z).
	center: tuple[float, float] = (0.2, 3.9)
	#: Radius of the recess in the plate.
	recess_radius: float = 2.3
	#: Depth of the recess.
	recess_depth: float = 0.3
	#: Height at which the rings start, just above the recess floor.
	seat: float = -0.26
	#: Printed scale ring as (inner radius, outer radius, top).
	scale_ring: tuple[float, float, float] = (1.74, 2.25, -0.05)
	#: Thin black ring as (inner radius, outer radius, top).
	black_ring: tuple[float, float, float] = (1.63, 1.70, 0.0)
	#: Knurled ring as (inner radius, outer radius, top).
	knurl: tuple[float, float, float] = (1.30, 1.58, 0.15)
	#: Teeth around the knurled ring.
	knurl_teeth: int = 110
	#: Height of a knurl tooth.
	knurl_depth: float = 0.05
	#: Polished bezel inside the knurl as (inner radius, outer radius, top).
	bezel: tuple[float, float, float] = (1.20, 1.26, 0.09)
	#: Radius of the turned disc.
	disc_radius: float = 1.16
	#: Height of the turned disc.
	disc_top: float = 0.02
	#: Radius where the turned grooves stop.
	groove_inner: float = 0.5
	#: Radial distance between grooves.
	groove_pitch: float = 0.075
	#: Depth of a groove.
	groove_depth: float = 0.008
	#: Black hub ring as (inner radius, outer radius, top).
	hub_ring: tuple[float, float, float] = (0.37, 0.47, 0.1)
	#: Radius of the domed hub cap.
	cap_radius: float = 0.34
	#: Angle of zero metres and of five metres (degrees). Zero is toward +X, ninety is up.
	metre_arc: tuple[float, float] = (164.0, 16.0)
	#: Angle of zero feet and of sixteen feet (degrees).
	foot_arc: tuple[float, float] = (196.0, 344.0)
	#: Outer end of the ticks.
	tick_radius: float = 2.19
	#: Radius of the numerals.
	numeral_radius: float = 1.92
	#: Cap height of the numerals.
	numeral_height: float = 0.17


#: Concentric feature on the front plate.
DIAL = DialDimensions()


@dataclass(frozen=True)
class LockDimensions:
	"""Sliding lock in its black escutcheon, near the front top corner."""

	#: Recess in the front plate as (center x, center z, width, height, corner radius).
	recess: tuple = (-2.56, 5.95, 1.02, 1.9, 0.36)
	#: Depth of the recess.
	recess_depth: float = 0.33
	#: Gap between the escutcheon and its recess.
	seam: float = 0.04
	#: Height of the escutcheon above the plate face.
	proud: float = 0.02
	#: Slot the button slides in as (center x, center z, width, height, corner radius).
	slot: tuple = (-2.70, 5.95, 0.42, 1.52, 0.16)
	#: Depth of the slot.
	slot_depth: float = 0.24
	#: Middle of the button as (x, z).
	button: tuple[float, float] = (-2.70, 6.2)
	#: Stem inside the slot as (width, height, corner radius).
	stem: tuple = (0.34, 0.7, 0.12)
	#: Ribbed cap as (width, height, corner radius).
	cap: tuple = (0.56, 0.88, 0.2)
	#: Distance from the middle plane to the face of the cap.
	cap_face: float = 2.22
	#: Position of the printed marks along X.
	mark_x: float = -2.25


#: Sliding lock.
LOCK = LockDimensions()


@dataclass(frozen=True)
class ClipDimensions:
	"""Bent steel belt clip on the back plate."""

	#: Centre line of the strip as (y, z, bend radius), from the mount to the free lip.
	line: tuple = (
		(1.955, 6.75, 0.0),
		(1.955, 6.15, 0.2),
		(2.24, 5.85, 0.3),
		(2.22, 3.4, 1.5),
		(2.06, 2.45, 0.3),
		(2.16, 2.15, 0.2),
		(2.40, 1.95, 0.0),
	)
	#: Thickness of the strip.
	thickness: float = 0.09
	#: Extent along X.
	span: tuple[float, float] = (-0.3, 1.5)


#: Belt clip.
CLIP = ClipDimensions()


@dataclass(frozen=True)
class MouthDimensions:
	"""Black lip the blade comes out of."""

	#: Lip seen from the front as (center y, center z, width, height, corner radius).
	lip: tuple = (0.0, 1.07, 2.5, 1.7, 0.42)
	#: Extent along X. The first value is the face of the lip.
	span: tuple[float, float] = (-4.24, -3.55)
	#: Half width of the slot.
	slot_half_width: float = 1.01
	#: Clearance above and below the blade.
	slot_clearance: float = 0.06
	#: Depth of the slot.
	slot_depth: float = 0.5


#: Black lip the blade comes out of.
MOUTH = MouthDimensions()


@dataclass(frozen=True)
class BladeDimensions:
	"""Concave steel blade and what is printed on it."""

	#: Half of the width across.
	half_width: float = 0.95
	#: Thickness of the steel.
	thickness: float = 0.025
	#: Radius of the curve across the blade, for a rise of 0.18 at the edges.
	curve_radius: float = 2.6
	#: Height of the underside at the middle.
	underside: float = 0.92
	#: Distance from the mouth to the zero at the outside of the hook.
	pulled: float = 7.5
	#: Where the hidden end of the blade stops inside the case.
	tail_x: float = -3.6
	#: Edge of the scale, at the far side of the blade.
	tick_edge: float = 0.91
	#: Millimetre tick as (length, width).
	millimetre: tuple[float, float] = (0.2, 0.018)
	#: Half centimetre tick as (length, width).
	half_centimetre: tuple[float, float] = (0.33, 0.024)
	#: Centimetre tick as (length, width).
	centimetre: tuple[float, float] = (0.48, 0.032)
	#: Middle of the numerals across the blade.
	numeral_y: float = 0.08
	#: Cap height of the numerals.
	numeral_height: float = 0.46


#: Concave steel blade.
BLADE = BladeDimensions()


@dataclass(frozen=True)
class HookDimensions:
	"""End hook: a strap riveted on the blade and a flange bent down."""

	#: Thickness of the flange along X.
	flange_thickness: float = 0.12
	#: Half width of the flange.
	flange_half_width: float = 0.99
	#: How far the flange reaches below the underside of the blade.
	drop: float = 0.62
	#: Radius of the lower corners of the flange.
	corner: float = 0.32
	#: Length of the strap from the outside of the flange.
	strap_length: float = 0.74
	#: Thickness of the strap.
	strap_thickness: float = 0.07
	#: Rivets as (distance from the outside of the flange, y).
	rivets: tuple = ((0.42, -0.45), (0.42, 0.45))
	#: Radius of a rivet head.
	rivet_radius: float = 0.14
	#: Height of the domed rivet head.
	rivet_height: float = 0.075
	#: Width of the dark contact line around a rivet.
	rivet_seat: float = 0.018
	#: Stiffening bead pressed into the flange as (width, height, rise from the flange face).
	bead: tuple[float, float, float] = (1.35, 0.14, 0.045)


#: End hook.
HOOK = HookDimensions()

#: Position of the zero of the scale, at the outside of the hook.
ZERO_X = MOUTH.span[0] - BLADE.pulled

_HERO = Shot(
	azimuth_deg=30.0,
	elevation_deg=23.0,
	roll_deg=-20.0,
	focal_mm=100.0,
	framing=Fit(margin=0.04, sweep_deg=0.0, steps=1),
	resolution=(1600, 1600),
)

#: Camera setups of the tape measure, by shot name.
TAPE_SHOTS = MappingProxyType(
	{
		# Page section about what comes back.
		"hero": _HERO,
		# Circle crop of the hook and the first centimetres.
		"detail-blade": Shot(
			azimuth_deg=34.0,
			elevation_deg=40.0,
			roll_deg=-18.0,
			focal_mm=105.0,
			framing=Window(
				target=(ZERO_X + 1.9, 0.0, 0.95),
				width=5.2,
				focus=(ZERO_X + 1.2, 0.1, 0.95),
				aperture=1.0,
			),
			resolution=(900, 900),
			backdrop=(0.006, 0.007, 0.009),
		),
		# Form study under the hero camera.
		"clay": replace(_HERO, clay=True),
	}
)
