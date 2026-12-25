"""Dimensions and camera shots of the tape measure.

Units are cm. The case stands on Z zero, its round face looks toward -Y and the
blade leaves toward -X at the bottom of that end.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from materials.types import Falloff
from shared_types import Fit, Shot


@dataclass(frozen=True)
class CaseDimensions:
	"""The off-white case, two halves with a part line between them."""

	#: Width along the blade.
	width: float = 7.0
	#: Height from the flat base.
	height: float = 6.6
	#: Depth from the front face to the back face.
	depth: float = 3.4
	#: Radius of the two top corners.
	shoulder: float = 2.0
	#: Radius of the two bottom corners.
	heel: float = 0.5
	#: Edge radius of the front and back rims.
	rim: float = 0.3
	#: Width of the part line round the middle of the depth.
	gap: float = 0.05
	#: Depth of the part line.
	groove_depth: float = 0.11
	#: Radius of the edges on both sides of the part line.
	groove_edge: float = 0.018
	#: Edge radius of the floor of the part line.
	floor_edge: float = 0.005
	#: Cap height of the printed length.
	label_height: float = 0.27
	#: The printed length of the blade.
	label: str = "5 m"
	#: Height of the middle of the printed length.
	label_z: float = 0.66

	@property
	def center(self) -> tuple[float, float]:
		"""Middle of the front face as (x, z)."""
		return 0.0, self.height / 2


#: The case.
CASE = CaseDimensions()


@dataclass(frozen=True)
class DiscDimensions:
	"""The round black face, flush in the front of the case."""

	#: Radius of the disc.
	radius: float = 2.1
	#: Gap round the disc.
	groove: float = 0.07
	#: Depth of the seat the disc sits in.
	seat_depth: float = 0.3
	#: Radius of the edge of the seat, and the depth of the black floor of the gap.
	seat_edge: float = 0.055
	#: Edge radius of the disc.
	edge: float = 0.06
	#: Radius of the plain middle, inside the turned ring.
	plain_radius: float = 1.42
	#: Width of the plain land between the edge of the disc and the turned ring.
	land: float = 0.06
	#: Distance between turned grooves.
	turn_pitch: float = 0.1
	#: Depth of a turned groove.
	turn_depth: float = 0.045
	#: Profile points across one turned groove.
	turn_samples: int = 12
	#: Segments round the seat of the disc.
	segments: int = 192


#: The round face.
DISC = DiscDimensions()


@dataclass(frozen=True)
class LockDimensions:
	"""Slider on a small black plate that follows the shoulder above the mouth."""

	#: Direction of the middle of the plate from the axis of the shoulder, from +X toward +Z (degrees).
	angle_deg: float = 138.0
	#: Length of the plate along the shoulder and its width across.
	plate: tuple[float, float] = (2.0, 1.3)
	#: Corner radius of the plate.
	corner: float = 0.2
	#: Height of the plate face above the case.
	proud: float = 0.1
	#: How far the plate reaches into the case.
	sunk: float = 0.1
	#: Edge radius of the plate face.
	edge: float = 0.04
	#: Edge radius of the sunk back of the plate.
	back_edge: float = 0.01
	#: Radius of the lip of the slot.
	slot_lip: float = 0.02
	#: Depth of the slot, shallow enough to stay above the case.
	slot_depth: float = 0.08
	#: Clearance between the slider and the sides and ends of the slot.
	slot_clearance: float = 0.035
	#: Distance the slider moves.
	travel: float = 0.44
	#: Length and width of the slider.
	slider: tuple[float, float] = (1.1, 0.8)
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
	#: Width and length of a grip line.
	grip_line: tuple[float, float] = (0.065, 0.54)
	#: Depth of a grip line.
	grip_depth: float = 0.065


#: Lock slider.
LOCK = LockDimensions()


@dataclass(frozen=True)
class BendSettings:
	"""How flat parts are bent onto the shoulder."""

	#: Longest step along the arc.
	step: float = 0.05
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 35.0


#: How flat parts are bent onto the shoulder.
BEND = BendSettings()


@dataclass(frozen=True)
class MouthDimensions:
	"""Black lip the blade comes out of."""

	#: Width across and height of the lip.
	size: tuple[float, float] = (2.5, 1.14)
	#: Height of the middle of the lip.
	z: float = 0.8
	#: Corner radius of the lip seen from the end.
	corner: float = 0.3
	#: How far the lip stands out of the end of the case.
	proud: float = 0.15
	#: How far the lip reaches into the case.
	sunk: float = 0.4
	#: Edge radius of the face of the lip.
	edge: float = 0.1
	#: Half width of the slot.
	slot_half_width: float = 1.0
	#: Clearance above and below the blade.
	slot_clearance: float = 0.07
	#: Corner radius of the slot.
	slot_corner: float = 0.06
	#: Radius of the lip of the slot.
	slot_lip: float = 0.03
	#: How far the floor of the slot stops short of the case.
	floor_gap: float = 0.02
	#: Edge radius of the back of the lip, inside the case.
	back_edge: float = 0.02

	@property
	def face(self) -> float:
		"""Position of the face of the lip along X."""
		return -CASE.width / 2 - self.proud


#: The mouth.
MOUTH = MouthDimensions()


@dataclass(frozen=True)
class BladeDimensions:
	"""Curved steel blade and what is printed on it."""

	#: Half of the width across.
	half_width: float = 0.95
	#: Thickness of the steel.
	thickness: float = 0.03
	#: Radius of the curve across the blade.
	curve_radius: float = 2.6
	#: Height of the underside at the middle.
	underside: float = 0.64
	#: Distance from the mouth to the zero at the outside of the hook.
	pulled: float = 7.6
	#: Where the graduations end at each side of the blade.
	tick_edge: float = 0.92
	#: Millimetre tick as (length, width).
	millimetre: tuple[float, float] = (0.19, 0.022)
	#: Half centimetre tick as (length, width).
	half_centimetre: tuple[float, float] = (0.27, 0.03)
	#: Centimetre tick as (length, width).
	centimetre: tuple[float, float] = (0.36, 0.042)
	#: Cap height of the numbers.
	numeral_height: float = 0.56
	#: Corner radius of the edges of the strip in its cross section.
	edge_corner: float = 0.01
	#: Edge radius of the two ends of the strip.
	end_edge: float = 0.005
	#: Gap between the flange of the hook and the end of the strip.
	hook_gap: float = 0.005
	#: Length before the mouth that carries no tick.
	tick_clear: float = 0.05
	#: Straight pieces across the curve of the cross section.
	section_steps: int = 48

	@property
	def zero(self) -> float:
		"""Position of the zero of the scale, at the outside of the hook."""
		return MOUTH.face - self.pulled


#: The blade.
BLADE = BladeDimensions()


@dataclass(frozen=True)
class HookDimensions:
	"""End hook: a strap on the blade and a flange bent down."""

	#: Thickness of the flange along X.
	flange_thickness: float = 0.12
	#: Half width of the flange.
	flange_half_width: float = 0.99
	#: How far the flange reaches below the underside of the blade.
	drop: float = 0.55
	#: Radius of the lower corners of the flange.
	corner: float = 0.25
	#: Length of the strap from the outside of the flange.
	strap_length: float = 0.55
	#: Thickness of the strap.
	strap_thickness: float = 0.07
	#: Corner radius where the flange meets the top of the strap.
	top_corner: float = 0.035
	#: Edge radius of the flange.
	flange_edge: float = 0.028
	#: Gap between the blade and the strap.
	seat_gap: float = 0.002
	#: Corner radius of the strap in its cross section.
	strap_corner: float = 0.022
	#: How far the strap starts from the outside of the flange.
	strap_inset: float = 0.03
	#: Edge radius of the ends of the strap.
	strap_edge: float = 0.018


#: End hook.
HOOK = HookDimensions()

#: Holds the hook below white, since its flat strap would otherwise mirror the whole sky.
HOOK_SHADE = Falloff(
	bright=(BLADE.zero, BLADE.underside),
	dim=(BLADE.zero + HOOK.strap_length, BLADE.underside - HOOK.drop),
	stops=((0.0, 0.6), (1.0, 0.46)),
	crest=0.6,
	trough=0.4,
)

#: Darkens the end with the mouth, which the room light alone leaves nearly as light as the face.
#: The ramp runs across the rounded rim only, and the far heights hold its vertical part still.
CASE_SHADE = Falloff(
	bright=(-CASE.width / 2 + CASE.rim, 1000.0),
	dim=(-CASE.width / 2, -1000.0),
	stops=((0.0, 0.8), (0.25, 0.8), (0.75, 0.6), (1.0, 0.6)),
	crest=0.77,
	trough=0.68,
)

#: Camera setups of the tape measure, by shot name.
TAPE_SHOTS = MappingProxyType(
	{
		# Tipped so that the blade runs down to the lower left, with the round face in full view.
		"hero": Shot(
			azimuth_deg=26.0,
			elevation_deg=28.0,
			roll_deg=-14.0,
			focal_mm=135.0,
			framing=Fit(margin=0.055, sweep_deg=0.0, steps=1),
			resolution=(1700, 1700),
			# The light stays in front of the face, so the end with the mouth falls into shade.
			rig_azimuth_deg=-32.0,
			# No light from behind or from the left, so that the front face stays the lightest. The
			# two reflection cards draw the sweep of light round the turned grooves.
			panel_gains=(
				("key", 1.02),
				("overhead", 0.0),
				("flank-card", 2.0),
				("far-card", 0.0),
				("front-card", 0.5),
				("under-card", 3.0),
				("bevel-card", 2.0),
				("sheen-strip", 1.5),
			),
			# The front card stays off the disc. Reflections of the key card, the sheen strip and the
			# bevel card would pale the orange of the slider, so those three stay off it.
			panel_links=(
				("front-card", ("case", "label", "lock", "blade", "mouth", "hook")),
				("key-card", ("case", "face", "label", "lock-plate", "blade", "mouth", "hook")),
				("sheen-strip", ("case", "face", "label", "lock-plate", "blade", "mouth", "hook")),
				("bevel-card", ("case", "face", "label", "lock-plate", "blade", "mouth", "hook")),
			),
		),
	}
)
