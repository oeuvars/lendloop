"""Dimensions and camera shots of the drill.

Units are cm. The bore runs along X with the chuck toward -X, Z is up and the
controls face -Y.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from types import MappingProxyType

from materials.types import Falloff
from shared_types import Fit, Shot, Window


@dataclass(frozen=True)
class BodyDimensions:
	"""Motor housing: black chassis, aluminium shell and end caps."""

	#: Half thickness of the black parts.
	chassis_half_depth: float = 3.1
	#: Half thickness of the aluminium shell, proud of the chassis.
	shell_half_depth: float = 3.3
	#: Edge radius of the shell.
	shell_bevel: float = 0.5
	#: Edge radius of the lower chassis.
	chassis_bevel: float = 0.4
	#: Silhouette of the shell as (x, z, corner radius). The top slopes down to the rear.
	shell_outline: tuple = ((0.54, -2.2, 0.8), (13.30, -2.2, 1.4), (13.30, 3.56, 1.5), (0.54, 4.05, 1.1))
	#: Silhouette of the lower chassis. It stops 0.04 short of the shell.
	chassis_outline: tuple = ((0.0, -4.2, 1.0), (15.0, -4.2, 1.2), (15.0, -2.24, 0.5), (0.0, -2.24, 0.5))
	#: Silhouette of the hidden core that backs the shadow gaps.
	core_outline: tuple = ((0.3, -2.46, 0.2), (13.5, -2.46, 0.2), (13.5, 1.9, 0.2), (0.3, 1.9, 0.2))
	#: Front bulkhead as (y, z, corner radius).
	bulkhead_outline: tuple = ((-3.1, -2.2, 0.3), (3.1, -2.2, 0.3), (3.1, 3.2, 1.2), (-3.1, 3.2, 1.2))
	#: Rear end cap as (y, z, corner radius).
	cap_outline: tuple = ((-3.1, -2.2, 0.4), (3.1, -2.2, 0.4), (3.1, 3.0, 1.2), (-3.1, 3.0, 1.2))
	#: Screw positions on both shell flanks as (x, z, slot angle in radians).
	shell_screws: tuple = ((1.55, -1.2, 0.5), (1.65, 2.9, 2.3), (12.2, -1.15, 1.9), (12.1, 2.55, 0.2))
	#: Screw positions on both chassis flanks.
	chassis_screws: tuple = ((1.25, -3.2, 1.1), (10.3, -3.2, 2.7))
	#: Radius of a screw head.
	screw_radius: float = 0.25


#: Motor housing.
BODY = BodyDimensions()


@dataclass(frozen=True)
class NoseDimensions:
	"""Gearbox ring, torque collar and chuck, as axial spans and radii."""

	#: Fixed black ring against the housing.
	gearbox_span: tuple[float, float] = (-1.20, -0.04)
	#: Radius of the fixed ring.
	gearbox_radius: float = 2.86
	#: Smooth collar band that carries the numerals.
	scale_span: tuple[float, float] = (-2.54, -1.24)
	#: Radius of the numeral band.
	scale_radius: float = 2.8
	#: Knurled collar band.
	knurl_span: tuple[float, float] = (-3.64, -2.58)
	#: Radius over the knurl crests.
	knurl_radius: float = 2.83
	#: Number of knurl teeth.
	knurl_teeth: int = 120
	#: Height of a knurl tooth.
	knurl_depth: float = 0.075
	#: Fluted chuck sleeve.
	sleeve_span: tuple[float, float] = (-6.40, -3.94)
	#: Outer radius of the sleeve.
	sleeve_radius: float = 2.28
	#: Number of grip flutes.
	flute_count: int = 12
	#: Depth of a flute.
	flute_depth: float = 0.14
	#: Axial extent of the flutes.
	flute_span: tuple[float, float] = (-6.22, -4.52)
	#: Polished ring in front of the sleeve.
	trim_span: tuple[float, float] = (-6.62, -6.44)
	#: Radius of the twist bit.
	bit_radius: float = 0.4
	#: Axial position of the bit point.
	bit_tip: float = -15.6
	#: Axial position of the bit end hidden in the chuck.
	bit_base: float = -7.55
	#: Axial position where the flutes run out into the shank.
	bit_flute_end: float = -10.1
	#: Axial advance of one full turn of the flutes.
	bit_lead: float = 4.3


#: Gearbox ring, torque collar and chuck.
NOSE = NoseDimensions()


@dataclass(frozen=True)
class CollarScale:
	"""Printed torque scale."""

	#: Highest setting. Numbering starts at one.
	steps: int = 20
	#: Angle between neighbouring numbers (degrees).
	spacing_deg: float = 17.0
	#: Angle of the fixed index line. Zero faces -Y, positive is upward.
	index_deg: float = 8.0
	#: Number that sits on the index line.
	setting: int = 8
	#: Axial position of the numerals.
	numeral_axial: float = -1.96
	#: Cap height of the numerals.
	numeral_height: float = 0.42


#: Printed torque scale.
SCALE = CollarScale()


@dataclass(frozen=True)
class GripDimensions:
	"""Pistol grip. Positions across it are s down the axis and eta toward the rear."""

	#: Point on the underside of the housing where the grip axis starts.
	origin: tuple[float, float, float] = (8.2, 0.0, -4.2)
	#: Rake toward the rear (degrees).
	rake_deg: float = 12.0
	#: Grip sections as (s, half depth, half width, corner radius, rearward shift).
	#: The shift grows mid grip, which swells the palm side and leaves the front straight.
	sections: tuple = (
		(0.81, 2.50, 1.82, 1.15, 0.0),
		(1.5, 2.38, 1.78, 1.20, 0.0),
		(2.8, 2.38, 1.78, 1.22, 0.08),
		(4.6, 2.50, 1.79, 1.25, 0.20),
		(6.4, 2.38, 1.78, 1.20, 0.08),
		(8.0, 2.46, 1.80, 1.20, 0.0),
		(9.1, 2.75, 1.90, 1.25, 0.0),
	)
	#: Flare into the underside of the housing, in the same form.
	neck: tuple = ((-0.7, 3.15, 2.25, 1.2), (0.0, 3.0, 2.15, 1.2), (0.5, 2.62, 1.92, 1.15))
	#: Polished ring between the flare and the grip.
	ring: tuple = ((0.61, 2.57, 1.89, 1.17), (0.65, 2.57, 1.89, 1.17))
	#: Flat side of the grip that carries the rib panel.
	flank: float = 1.78
	#: Ribs on each flank panel.
	rib_count: int = 12
	#: Distance between rib centres.
	rib_pitch: float = 0.2
	#: Width of a rib.
	rib_width: float = 0.15
	#: Height of a rib above the panel.
	rib_height: float = 0.085
	#: Edge radius of a rib top, which rounds it over.
	rib_crown: float = 0.07
	#: Length of a rib.
	rib_length: float = 6.0
	#: Distance along the grip to the middle of the rib panel.
	panel_center: float = 4.8


#: Pistol grip.
GRIP = GripDimensions()


@dataclass(frozen=True)
class BatteryDimensions:
	"""Battery block and the foot it clips to."""

	#: Middle of the block along X.
	center_x: float = 8.7
	#: Length along X and width along Y.
	plan: tuple[float, float] = (12.6, 7.0)
	#: Corner radius seen from above.
	corner: float = 1.6
	#: Edge radius of the block, top and bottom.
	edge: float = 0.15
	#: Height of the block.
	body_span: tuple[float, float] = (-17.42, -14.22)
	#: Silver band under the grip foot, inside a parting line on both sides.
	band_span: tuple[float, float] = (-14.17, -13.99)
	#: Grip foot.
	foot_span: tuple[float, float] = (-13.95, -12.5)
	#: Middle of the grip foot along X.
	foot_x: float = 10.11
	#: Height of the charge lamps and the latch.
	detail_z: float = -15.72
	#: Position of the first charge lamp along X.
	lamp_x: float = 9.6
	#: Distance between lamps.
	lamp_pitch: float = 0.56
	#: Number of lamps.
	lamp_count: int = 4


#: Battery block and grip foot.
BATTERY = BatteryDimensions()


@dataclass(frozen=True)
class ControlLayout:
	"""Controls on the -Y flank, as (x, z) on the shell face."""

	#: Speed selector.
	knob: tuple[float, float] = (10.35, 1.0)
	#: Gear switch.
	switch: tuple[float, float] = (8.15, 1.0)
	#: Mode legend.
	legend_x: float = 6.25
	#: Radius of the dotted arc around the selector.
	arc_radius: float = 1.32
	#: Angle of the selector pointer, from +X toward +Z (degrees).
	pointer_deg: float = 123.75


#: Controls on the camera side flank.
CONTROLS = ControlLayout()

@dataclass(frozen=True)
class LightingSettings:
	"""Light the drill asks for beyond the shared rig."""

	#: Falloff across the shell flanks, from the front top corner to the rear bottom one.
	shell: Falloff = Falloff(
		bright=(0.54, 4.05),
		dim=(13.30, -2.2),
		stops=((0.0, 0.96), (0.3, 0.70), (0.55, 0.34), (0.8, 0.13), (1.0, 0.06)),
		crest=0.98,
		trough=0.05,
	)
	#: (panel name, factor). Brighter flank cards, and the low strip for the lower edges.
	panel_gains: tuple = (("flank-card", 1.6), ("far-card", 1.9), ("under-strip", 1.0))


#: Light the drill asks for beyond the shared rig.
LIGHTING = LightingSettings()

# The turn passes the chuck in front of the camera and ends on the other flank.
_HERO = Shot(
	azimuth_deg=30.0,
	elevation_deg=-10.0,
	roll_deg=26.0,
	focal_mm=100.0,
	framing=Fit(margin=0.03, sweep_deg=120.0, steps=48, center_first_pose=True),
	# 10:9 follows the outline of all the frames of the turn together.
	resolution=(1800, 1620),
	panel_gains=LIGHTING.panel_gains,
)

#: Camera setups of the drill, by shot name.
DRILL_SHOTS = MappingProxyType(
	{
		# Page opening.
		"hero": _HERO,
		# Scroll driven turn. Frame zero matches the hero.
		"turntable": replace(_HERO, resolution=(1600, 1440), turn_sweep_deg=120.0, frame_count=48),
		# Circle crop of the torque scale and knurl.
		"detail-collar": Shot(
			azimuth_deg=22.0,
			elevation_deg=4.0,
			roll_deg=0.0,
			focal_mm=105.0,
			framing=Window(target=(-2.3, -2.7, -0.1), width=4.6, focus=(-1.96, -2.79, 0.15), aperture=1.1),
			resolution=(900, 900),
			backdrop=(0.004, 0.0045, 0.0055),
		),
		# Circle crop of the selector, switch and labels.
		"detail-controls": Shot(
			azimuth_deg=24.0,
			elevation_deg=4.0,
			roll_deg=14.0,
			focal_mm=105.0,
			framing=Window(target=(9.0, -3.3, 0.75), width=6.4, focus=(9.6, -3.7, 0.9), aperture=0.45),
			resolution=(900, 900),
			backdrop=(0.012, 0.013, 0.016),
			panel_gains=LIGHTING.panel_gains,
		),
		# Form study under the hero camera.
		"clay": replace(_HERO, clay=True),
	}
)
