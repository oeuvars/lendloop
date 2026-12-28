"""Renders the LendLoop logo as a realistic forged 3D climbing carabiner.

blender --background --python art/carabiner.py -- --variant light --quality draft --output DIR
blender --background --python art/carabiner.py -- --variant dark --quality draft --output DIR
blender --background --python art/carabiner.py -- --variant dark --quality final --output DIR --assets
"""

from __future__ import annotations

import argparse
import os
import sys
import time
from dataclasses import dataclass
from math import atan2, cos, hypot, pi, radians, sin
from pathlib import Path

import bpy  # noqa: F401  (must load before mathutils and addon_utils)
import numpy as np
from mathutils import Vector

# Allow importing sibling modules from `art/` when invoked via `blender --python art/carabiner.py`.
ART_DIR = str(Path(__file__).resolve().parent)
if ART_DIR not in sys.path:
	sys.path.insert(0, ART_DIR)

from constants import QUALITIES, RENDER, VIEWS  # noqa: E402
from geometry import Geometry  # noqa: E402
from geometry.surface import Surface  # noqa: E402
from node_graph import NodeGraph  # noqa: E402
from shared_types import Fit, Quality, Shot  # noqa: E402
from studio import Studio  # noqa: E402
from studio.constants import GRADE, PATHS, WORLD  # noqa: E402
from studio.rig import Rig  # noqa: E402
from studio.types import Panel  # noqa: E402

# ---------------------------------------------------------------------------
# Exact LendLoop SVG geometry mapped to 3D centimeters (X right, Z up, -Y camera)
# Source: src/components/ui/constants.ts LOGO
#   LOOP: M37.49 20.5 L37.87 19.57 A11.2 11.2 0 0 0 17.1 11.18
#         L10.13 28.43 A11.2 11.2 0 0 0 30.9 36.82
#   GATE: M30.9 36.82 L26.58 19.76
#   LINE_WIDTH: 7.7
# ---------------------------------------------------------------------------
SVG_SCALE = 0.25  # cm per SVG unit (~12.2 cm tall forged climbing carabiner)
SVG_CX, SVG_CY = 24.0, 24.0


def _svg_to_xz(x: float, y: float) -> tuple[float, float]:
	return ((x - SVG_CX) * SVG_SCALE, (SVG_CY - y) * SVG_SCALE)


BEND_RADIUS = 11.2 * SVG_SCALE  # 2.80 cm
TOP_CENTER = np.array(_svg_to_xz(27.485, 15.375), dtype=np.float64)
BOT_CENTER = np.array(_svg_to_xz(20.515, 32.625), dtype=np.float64)
NOSE_TIP = np.array(_svg_to_xz(37.49, 20.50), dtype=np.float64)
NOSE_TANGENT = np.array(_svg_to_xz(37.87, 19.57), dtype=np.float64)
SPINE_TOP = np.array(_svg_to_xz(17.10, 11.18), dtype=np.float64)
SPINE_BOT = np.array(_svg_to_xz(10.13, 28.43), dtype=np.float64)
HINGE_PT = np.array(_svg_to_xz(30.90, 36.82), dtype=np.float64)
GATE_TIP_PT = np.array(_svg_to_xz(26.58, 19.76), dtype=np.float64)

# Frame orientation basis in X-Z plane: u points right (from spine to gate side), v points up along spine.
_axis = TOP_CENTER - BOT_CENTER
_axis_len = float(np.linalg.norm(_axis))
AXIS_V = _axis / _axis_len  # ~ (0.3746, 0.9272)
AXIS_U = np.array([AXIS_V[1], -AXIS_V[0]], dtype=np.float64)  # ~ (0.9272, -0.3746)
HALF_LEN = _axis_len / 2.0  # 2.325 cm

# Gate direction basis in X-Z plane.
_gate_vec = GATE_TIP_PT - HINGE_PT
GATE_LEN = float(np.linalg.norm(_gate_vec))  # 4.40 cm
GATE_V = _gate_vec / GATE_LEN
GATE_U = np.array([GATE_V[1], -GATE_V[0]], dtype=np.float64)

# Frame cross-section parameters (cm).
# Matches the bold logo stroke (7.7 * 0.25 = 1.925 cm) with real forged I-beam proportions.
HALF_W = 0.92  # in-plane half-width of forged bar (1.84 cm total)
HALF_D = 0.72  # half-depth front-to-back (1.44 cm total thickness)
CORNER_R = 0.28  # generous forged outer fillet radius
WEB_DEPTH = 0.25  # recessed forged I-beam pocket depth per side
WEB_HALF_W = 0.44  # half-width of the recessed web pocket
WEB_BLEND = 0.17  # smooth forged transition fillet around the web pocket

# Hinge clevis yoke parameters.
CLEVIS_SLOT_HALF_Y = 0.36  # half-width of milled slot between the two hinge cheeks
CLEVIS_EAR_R = 0.94  # outer radius of the rounded hinge boss around the pivot pin
PIN_RADIUS = 0.30  # stainless steel pivot rivet shaft radius
PIN_HEAD_RADIUS = 0.44  # chamfered rivet head radius visible on front & back faces

# Keylock nose parameters.
NOSE_EXT = 0.10  # slight extension past SVG nose tip for machined flat bevel

# Gate sleeve parameters (chunky anodized orange locking sleeve on steel inner core).
SLEEVE_START = 0.42  # exposes a crisp sliver of dark machined hinge collar inside the clevis slot
SLEEVE_END = GATE_LEN  # matches SVG gate tip exactly
SLEEVE_HALF_W = 0.86  # bold width matching logo (1.72 cm diameter)
SLEEVE_HALF_D = 0.63  # sculpted oval-barrel depth so it fits cleanly & looks tactile
GROOVE_COUNT = 6
GROOVE_PITCH = 0.30
GROOVE_DEPTH = 0.044
GROOVE_HALF_WIDTH = 0.052


@dataclass(frozen=True)
class CarabinerPalette:
	frame_color: tuple[float, float, float]
	frame_metallic: float
	frame_roughness: float
	frame_coat: float
	web_color: tuple[float, float, float]
	web_roughness: float
	steel_color: tuple[float, float, float]
	steel_roughness: float
	orange_color: tuple[float, float, float]
	orange_metallic: float
	orange_roughness: float
	dark_slot_color: tuple[float, float, float]
	collar_color: tuple[float, float, float]
	collar_metallic: float
	collar_roughness: float


PALETTES = {
	# Light mode: hard-anodised gunmetal/charcoal forged aluminium + satin steel + anodized volt orange.
	"light": CarabinerPalette(
		frame_color=(0.052, 0.056, 0.064),
		frame_metallic=0.92,
		frame_roughness=0.29,
		frame_coat=0.22,
		web_color=(0.025, 0.028, 0.032),
		web_roughness=0.44,
		steel_color=(0.74, 0.75, 0.78),
		steel_roughness=0.19,
		orange_color=(0.99, 0.175, 0.011),
		orange_metallic=0.60,
		orange_roughness=0.28,
		dark_slot_color=(0.008, 0.009, 0.011),
		collar_color=(0.14, 0.145, 0.155),
		collar_metallic=0.95,
		collar_roughness=0.22,
	),
	# Dark mode & app icon: bead-blasted satin silver aluminium + pewter web + dark collar + anodized volt orange.
	"dark": CarabinerPalette(
		frame_color=(0.76, 0.775, 0.795),
		frame_metallic=1.0,
		frame_roughness=0.28,
		frame_coat=0.14,
		web_color=(0.44, 0.455, 0.475),
		web_roughness=0.40,
		steel_color=(0.84, 0.855, 0.88),
		steel_roughness=0.17,
		orange_color=(0.99, 0.185, 0.013),
		orange_metallic=0.60,
		orange_roughness=0.28,
		dark_slot_color=(0.018, 0.020, 0.024),
		collar_color=(0.075, 0.078, 0.088),
		collar_metallic=0.92,
		collar_roughness=0.24,
	),
}

# Custom studio shot: slight heroic 3/4 view so thickness, I-beam recess, keylock slot & knurled gate shine.
CARABINER_SHOT = Shot(
	azimuth_deg=20.0,
	elevation_deg=9.0,
	roll_deg=0.0,
	focal_mm=105.0,
	framing=Fit(margin=0.06, sweep_deg=0.0, steps=1),
	resolution=(1024, 1280),
	rig_azimuth_deg=-8.0,
)

# Dedicated product-photography light rig tailored for forged anodized metal + orange anodized aluminium.
CARABINER_PANELS = {
	"light": (
		# Large soft overhead-left key drawing lush gradients across the chamfered dark gunmetal frame.
		Panel("key", 34.0, 38.0, 34.0, 52.0, 52.0, radiance=3.6, falloff=0.42, feather=0.65),
		# Crisp narrow rim strip on upper-left to outline the dark spine sharply against light grounds.
		Panel("left-rim", 104.0, 22.0, 28.0, 12.0, 48.0, radiance=6.5, falloff=0.45, feather=0.55, diffuse=False),
		# Strong sculpted reflection card on right-back catching the keylock nose & orange sleeve ribs.
		Panel("right-rim", -115.0, 28.0, 30.0, 16.0, 46.0, radiance=4.8, falloff=0.40, feather=0.55, diffuse=False),
		# Small specular highlight card near the camera-front-left to glint off the I-beam flange & rivet pin.
		Panel("bevel-hi", 14.0, 24.0, 26.0, 11.0, 18.0, radiance=5.2, falloff=0.50, feather=0.70, diffuse=False),
		# Soft lower bounce keeping the bottom curve & hinge cheeks legible.
		Panel("under", 8.0, -40.0, 32.0, 42.0, 24.0, radiance=1.35, falloff=0.35, feather=0.60),
		# Gentle right fill.
		Panel("flank", -56.0, 6.0, 34.0, 28.0, 42.0, radiance=1.05, falloff=0.25, feather=0.60),
		# Overhead glossy bar rolling a clean highlight across the top arc.
		Panel("top-bar", 15.0, 74.0, 30.0, 38.0, 16.0, radiance=3.4, falloff=0.50, feather=0.60, diffuse=False),
		# Dark contrast flag so the metallic frame shows rich dark valleys between bright bevels.
		Panel("neg-right", -74.0, -6.0, 26.0, 18.0, 42.0, radiance=0.02, falloff=1.0, feather=0.08),
	),
	"dark": (
		# Main softbox modeling the bead-blasted silver aluminium smoothly.
		Panel("key", 34.0, 40.0, 34.0, 52.0, 52.0, radiance=2.6, falloff=0.48, feather=0.65),
		# Crisp left rim for the outer spine curve.
		Panel("left-rim", 108.0, 22.0, 28.0, 12.0, 48.0, radiance=3.8, falloff=0.45, feather=0.55, diffuse=False),
		# Right rim catching the nose and orange sleeve.
		Panel("right-rim", -118.0, 26.0, 30.0, 14.0, 44.0, radiance=3.2, falloff=0.40, feather=0.55, diffuse=False),
		# Front-left glint for machined chamfers & rivet pin.
		Panel("bevel-hi", 12.0, 26.0, 26.0, 10.0, 16.0, radiance=3.6, falloff=0.50, feather=0.70, diffuse=False),
		# Soft bounce underneath.
		Panel("under", 8.0, -38.0, 32.0, 44.0, 24.0, radiance=0.85, falloff=0.35, feather=0.60),
		# Quiet flank fill.
		Panel("flank", -56.0, 8.0, 34.0, 26.0, 40.0, radiance=0.75, falloff=0.25, feather=0.55),
		# Overhead strip across the top arc.
		Panel("top-bar", 15.0, 74.0, 30.0, 36.0, 16.0, radiance=2.2, falloff=0.45, feather=0.60, diffuse=False),
		# Dark flags creating authentic metallic contrast bands on bright satin aluminium!
		Panel("neg-right", -72.0, -4.0, 26.0, 22.0, 44.0, radiance=0.03, falloff=1.0, feather=0.10),
		Panel("neg-front", 2.0, -18.0, 24.0, 14.0, 16.0, radiance=0.08, falloff=1.0, feather=0.18, diffuse=False),
	),
}


# ---------------------------------------------------------------------------
# Signed-distance helpers (vectorized numpy)
# ---------------------------------------------------------------------------
def _smin(a: np.ndarray, b: np.ndarray, k: float) -> np.ndarray:
	h = np.maximum(k - np.abs(a - b), 0.0) / k
	return np.minimum(a, b) - h * h * k * 0.25


def _smax(a: np.ndarray, b: np.ndarray, k: float) -> np.ndarray:
	return -_smin(-a, -b, k)


def _rounded_rect_sdf(px: np.ndarray, py: np.ndarray, hw: np.ndarray | float, hd: np.ndarray | float, r: np.ndarray | float) -> np.ndarray:
	qx = np.abs(px) - (hw - r)
	qy = np.abs(py) - (hd - r)
	outside = np.hypot(np.maximum(qx, 0.0), np.maximum(qy, 0.0))
	inside = np.minimum(np.maximum(qx, qy), 0.0)
	return outside + inside - r


def _smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
	t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


def _frame_sdf(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
	"""Signed distance field of the forged I-beam carabiner frame with keylock nose and hinge clevis."""
	# Convert world (x, z) into carabiner local frame (u right, v up along spine).
	u = x * AXIS_U[0] + z * AXIS_U[1]
	v = x * AXIS_V[0] + z * AXIS_V[1]

	# Compute distance to the C-shaped centerline and normalized arc parameter s in [0, 1] (0=nose, 1=hinge).
	# Three segments:
	#   1) Top arc: centered at (0, +HALF_LEN), radius BEND_RADIUS, angle from 0 (nose) to pi (spine top).
	#   2) Spine: u = -BEND_RADIUS, v from +HALF_LEN to -HALF_LEN.
	#   3) Bottom arc: centered at (0, -HALF_LEN), radius BEND_RADIUS, angle from pi (spine bot) to 2*pi (hinge).
	arc_len = pi * BEND_RADIUS
	spine_len = 2.0 * HALF_LEN
	total_len = 2.0 * arc_len + spine_len

	# 1) Distance to top semicircle (only theta in [0, pi] where v >= HALF_LEN or capped smoothly).
	vt = v - HALF_LEN
	ang_t = np.arctan2(vt, u)
	# Clamp to [0, pi]
	ang_t_c = np.clip(ang_t, 0.0, pi)
	tx = BEND_RADIUS * np.cos(ang_t_c)
	tz = HALF_LEN + BEND_RADIUS * np.sin(ang_t_c)
	d_top = np.hypot(u - tx, v - tz)
	# Signed radial offset for top arc (positive = outside curve).
	r_top = np.hypot(u, vt) - BEND_RADIUS
	# Where clamped inside [0, pi], radial offset equals signed distance; use sign from radial.
	d_top_s = np.where(ang_t >= 0.0, np.abs(r_top), d_top)
	d_top_in = np.where(ang_t >= 0.0, r_top, np.where(u >= 0.0, r_top, -d_top))
	s_top = (ang_t_c * BEND_RADIUS) / total_len

	# 2) Distance to spine segment u = -BEND_RADIUS, v in [-HALF_LEN, +HALF_LEN].
	sv = np.clip(v, -HALF_LEN, HALF_LEN)
	d_spine = np.hypot(u + BEND_RADIUS, v - sv)
	s_spine = (arc_len + (HALF_LEN - sv)) / total_len

	# 3) Distance to bottom semicircle (angles [-pi, 0] mapped cleanly to [pi, 2*pi]).
	vb = v + HALF_LEN
	ang_b = np.arctan2(vb, u)  # in [-pi, pi]
	# Bottom arc is vb <= 0, i.e., ang_b in [-pi, 0].
	ang_b_c = np.clip(ang_b, -pi, 0.0)
	bx = BEND_RADIUS * np.cos(ang_b_c)
	bz = -HALF_LEN + BEND_RADIUS * np.sin(ang_b_c)
	d_bot = np.hypot(u - bx, v - bz)
	s_bot = (arc_len + spine_len + (ang_b_c + pi) * BEND_RADIUS) / total_len

	# Pick closest segment along centerline.
	d_center = np.minimum(np.minimum(d_top, d_spine), d_bot)
	use_top = (d_top <= d_spine) & (d_top <= d_bot)
	use_bot = (d_bot < d_top) & (d_bot <= d_spine)
	s = np.where(use_top, s_top, np.where(use_bot, s_bot, s_spine))

	# Exact end-plane cut at the nose (matching SVG nose segment heading down-left).
	# Local cutter box ONLY around the nose end so it never clips the spine or bottom curve!
	nose_tan = NOSE_TIP - NOSE_TANGENT
	nose_tan = nose_tan / np.linalg.norm(nose_tan)
	nose_cut_pt = NOSE_TIP + nose_tan * NOSE_EXT
	# Local coordinates relative to the nose face: dn > 0 is past the nose cut (empty space), dt is radial across the bar.
	dn = (x - nose_cut_pt[0]) * nose_tan[0] + (z - nose_cut_pt[1]) * nose_tan[1]
	nose_perp = np.array([nose_tan[1], -nose_tan[0]], dtype=np.float64)
	dt = (x - nose_cut_pt[0]) * nose_perp[0] + (z - nose_cut_pt[1]) * nose_perp[1]
	# Solid cutter slab sitting just past the nose tip covering only the nose bar width (~1.5 cm wide, 2.2 cm long).
	nose_cutter = np.maximum(
		np.maximum(-dn, dn - 1.6),
		np.abs(dt) - 1.45,
	)

	# End-cap roundness around the hinge center.
	d_hinge_pt = np.hypot(x - HINGE_PT[0], z - HINGE_PT[1])

	# Subtle sculpted width variation: slightly prouder at the spine & curves, crisp taper into nose & hinge.
	nose_taper = _smoothstep(0.0, 0.11, s)
	hw = HALF_W * (0.88 + 0.12 * nose_taper)
	hd = HALF_D * (0.90 + 0.10 * nose_taper)

	# Cross-section rounded rectangle (distance from centerline vs depth Y).
	# Keep edge crisp with CORNER_R.
	body = _rounded_rect_sdf(d_center, y, hw, hd, CORNER_R)

	# Add the slightly proud rounded hinge boss around the pivot pin.
	boss_section = _rounded_rect_sdf(d_hinge_pt, y, CLEVIS_EAR_R, HALF_D + 0.04, 0.24)
	body = _smin(body, boss_section, 0.18)

	# Trim the nose cleanly at the nose plane (with tiny bevel), keeping the spine and bottom loop untouched!
	body = _smax(body, -nose_cutter, 0.09)

	# Forged I-beam recessed web pockets on front (-Y) and back (+Y) faces.
	# Defined as a true pill-shaped SDF along arc length s in [s0, s1] so ends are silky smooth with zero pinch!
	s_world = s * total_len
	s0 = 2.40  # starts cleanly past the keylock nose neck
	s1 = total_len - 2.18  # ends cleanly before the hinge clevis boss
	# Distance outside the [s0, s1] arc span (0 inside, >0 outside).
	ds_end = np.maximum(s0 - s_world, s_world - s1)
	ds_end = np.maximum(ds_end, 0.0)
	# Distance from the pill-shaped pocket footprint in (arc, width) space.
	pocket_r = WEB_HALF_W
	pocket_2d = np.hypot(np.maximum(d_center - (pocket_r - 0.18), 0.0), ds_end) + np.minimum(
		np.maximum(d_center - (pocket_r - 0.18), ds_end), 0.0
	) - 0.18
	# Subtract pocket inside the outer faces (depth WEB_DEPTH with rounded bottom fillet).
	pocket_y = (hd - WEB_DEPTH) - np.abs(y)
	pocket_sdf = np.hypot(np.maximum(pocket_2d, 0.0), np.maximum(pocket_y, 0.0)) + np.minimum(
		np.maximum(pocket_2d, pocket_y), 0.0
	)
	# Carve pocket smoothly into body with soft forged wall transition.
	body = _smax(body, -pocket_sdf, WEB_BLEND)

	# Milled hinge clevis slot cutting the middle of the lower-right hinge yoke so the gate heel fits inside!
	# Slot sits around HINGE_PT facing upward along GATE_V.
	gx = x - HINGE_PT[0]
	gz = z - HINGE_PT[1]
	gv = gx * GATE_V[0] + gz * GATE_V[1]
	gu = gx * GATE_U[0] + gz * GATE_U[1]
	slot_r = np.hypot(np.maximum(np.abs(gu) - 1.10, 0.0), np.maximum(np.abs(gv - 0.48) - 1.05, 0.0))
	slot_inside = np.minimum(np.maximum(np.abs(gu) - 1.10, np.abs(gv - 0.48) - 1.05), 0.0)
	slot_xz = slot_r + slot_inside
	slot_y = np.abs(y) - CLEVIS_SLOT_HALF_Y
	clevis_slot = np.maximum(slot_xz, slot_y)
	body = _smax(body, -clevis_slot, 0.04)

	# Keylock nose notch recessed cleanly into the machined flat nose face.
	nose_in = -dn
	nt_vec = NOSE_TIP - TOP_CENTER
	nt_u = nt_vec / np.linalg.norm(nt_vec)
	nt_off = (x - NOSE_TIP[0]) * nt_u[0] + (z - NOSE_TIP[1]) * nt_u[1]
	kl_d = np.maximum(
		np.maximum(np.abs(nt_off) - 0.28, np.abs(y) - 0.26),
		np.maximum(nose_in - 0.52, -nose_in - 0.25),
	)
	body = _smax(body, -kl_d, 0.03)

	# Clean circular bore through the hinge cheeks for the stainless steel rivet pin.
	pin_bore = d_hinge_pt - (PIN_RADIUS - 0.01)
	body = _smax(body, -pin_bore, 0.025)

	return body


# ---------------------------------------------------------------------------
# Procedural Materials tailored to realistic anodized & forged climbing hardware
# ---------------------------------------------------------------------------
def _make_metal_material(
	name: str,
	color: tuple[float, float, float],
	*,
	metallic: float,
	roughness: float,
	coat: float = 0.0,
	grain_scale: float = 65.0,
	grain_depth: float = 0.0012,
	grain_roughness: float = 0.045,
	cloud_scale: float = 0.45,
	cloud_roughness: float = 0.03,
) -> bpy.types.Material:
	mat = bpy.data.materials.new(name)
	if mat.node_tree is None:
		mat.use_nodes = True
	graph = NodeGraph(mat.node_tree)
	coords = graph.node("ShaderNodeTexCoord")
	pos = graph.output(coords, "Object")

	# Ambient occlusion subtly deepens the forged I-beam pocket, grooves & hinge clevis slot.
	ao = graph.node("ShaderNodeAmbientOcclusion", {"Color": (*color, 1.0)}, samples=8)
	ao.inputs["Distance"].default_value = 0.85
	ao_fac = graph.node("ShaderNodeMapRange", {"Value": graph.output(ao, "AO"), "From Min": 0.15, "From Max": 1.0, "To Min": 0.42, "To Max": 1.0})
	tinted = graph.node(
		"ShaderNodeVectorMath",
		{0: color, 1: graph.output(ao_fac, "Result")},
		operation="SCALE",
	)

	inputs: dict = {
		"Base Color": graph.output(tinted, "Vector"),
		"Metallic": metallic,
		"Roughness": roughness,
		"Coat Weight": coat,
		"Coat Roughness": max(0.08, roughness * 0.65),
	}

	# Fine bead-blasted anodised micro-grain + slow cloud breakup.
	grain_noise = graph.node("ShaderNodeTexNoise", {"Vector": pos, "Scale": grain_scale, "Detail": 3.0, "Roughness": 0.55})
	grain = graph.output(grain_noise, "Factor")
	fine_r = graph.node(
		"ShaderNodeMath",
		{0: grain, 1: 2.0 * grain_roughness, 2: roughness - grain_roughness},
		operation="MULTIPLY_ADD",
	)
	cloud_noise = graph.node("ShaderNodeTexNoise", {"Vector": pos, "Scale": cloud_scale, "Detail": 3.0})
	cloud_off = graph.node(
		"ShaderNodeMath",
		{0: graph.output(cloud_noise, "Factor"), 1: 2.0 * cloud_roughness, 2: -cloud_roughness},
		operation="MULTIPLY_ADD",
	)
	total_r = graph.node("ShaderNodeMath", {0: graph.output(fine_r, "Value"), 1: graph.output(cloud_off, "Value")}, operation="ADD")
	inputs["Roughness"] = graph.output(total_r, "Value")

	if grain_depth > 0:
		bump = graph.node("ShaderNodeBump", {"Height": grain, "Distance": grain_depth, "Strength": 0.55})
		inputs["Normal"] = graph.output(bump, "Normal")

	shader = graph.node("ShaderNodeBsdfPrincipled", inputs)
	graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
	return mat


def _make_frame_material(palette: CarabinerPalette, variant: str) -> bpy.types.Material:
	"""Forged aluminium shader with smooth anti-aliased transition into the bead-blasted I-beam web."""
	mat = bpy.data.materials.new(f"carabiner-frame-{variant}")
	if mat.node_tree is None:
		mat.use_nodes = True
	graph = NodeGraph(mat.node_tree)
	coords = graph.node("ShaderNodeTexCoord")
	pos = graph.output(coords, "Object")

	# Smooth per-vertex attribute `web_factor` (0 = forged flange, 1 = recessed bead-blasted web pocket).
	web_attr = graph.node("ShaderNodeAttribute", attribute_name="web_factor")
	wf = graph.output(web_attr, "Fac")

	# Mix base color smoothly between outer forged flange and darker matte web pocket.
	diff_col = graph.node("ShaderNodeVectorMath", {0: palette.web_color, 1: palette.frame_color}, operation="SUBTRACT")
	base_col = graph.node(
		"ShaderNodeVectorMath",
		{0: graph.output(diff_col, "Vector"), 1: wf, 2: palette.frame_color},
		operation="MULTIPLY_ADD",
	)

	# Ambient occlusion subtly deepens the forged I-beam pocket, grooves & hinge clevis slot.
	ao = graph.node("ShaderNodeAmbientOcclusion", {"Color": (1.0, 1.0, 1.0, 1.0)}, samples=8)
	ao.inputs["Distance"].default_value = 0.85
	ao_fac = graph.node(
		"ShaderNodeMapRange",
		{"Value": graph.output(ao, "AO"), "From Min": 0.15, "From Max": 1.0, "To Min": 0.44, "To Max": 1.0},
	)
	tinted = graph.node(
		"ShaderNodeVectorMath",
		{0: graph.output(base_col, "Vector"), 1: graph.output(ao_fac, "Result")},
		operation="SCALE",
	)

	# Mix roughness smoothly between outer flange & slightly rougher bead-blasted web.
	base_r = graph.node(
		"ShaderNodeMath",
		{0: wf, 1: palette.web_roughness - palette.frame_roughness, 2: palette.frame_roughness},
		operation="MULTIPLY_ADD",
	)
	grain_scale = graph.node(
		"ShaderNodeMath",
		{0: wf, 1: 26.0, 2: 70.0},
		operation="MULTIPLY_ADD",
	)
	grain_noise = graph.node(
		"ShaderNodeTexNoise",
		{"Vector": pos, "Scale": graph.output(grain_scale, "Value"), "Detail": 3.0, "Roughness": 0.55},
	)
	grain = graph.output(grain_noise, "Factor")
	fine_r = graph.node(
		"ShaderNodeMath",
		{0: grain, 1: 0.095, 2: -0.0475},
		operation="MULTIPLY_ADD",
	)
	cloud_noise = graph.node("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.5, "Detail": 3.0})
	cloud_off = graph.node(
		"ShaderNodeMath",
		{0: graph.output(cloud_noise, "Factor"), 1: 0.06, 2: -0.03},
		operation="MULTIPLY_ADD",
	)
	sum_r1 = graph.node("ShaderNodeMath", {0: graph.output(base_r, "Value"), 1: graph.output(fine_r, "Value")}, operation="ADD")
	total_r = graph.node("ShaderNodeMath", {0: graph.output(sum_r1, "Value"), 1: graph.output(cloud_off, "Value")}, operation="ADD")

	bump_dist = graph.node(
		"ShaderNodeMath",
		{0: wf, 1: 0.0009, 2: 0.0011},
		operation="MULTIPLY_ADD",
	)
	bump = graph.node(
		"ShaderNodeBump",
		{"Height": grain, "Distance": graph.output(bump_dist, "Value"), "Strength": 0.55},
	)
	coat_w = graph.node(
		"ShaderNodeMath",
		{0: wf, 1: 0.04 - palette.frame_coat, 2: palette.frame_coat},
		operation="MULTIPLY_ADD",
	)

	shader = graph.node(
		"ShaderNodeBsdfPrincipled",
		{
			"Base Color": graph.output(tinted, "Vector"),
			"Metallic": palette.frame_metallic,
			"Roughness": graph.output(total_r, "Value"),
			"Coat Weight": graph.output(coat_w, "Value"),
			"Coat Roughness": max(0.08, palette.frame_roughness * 0.60),
			"Normal": graph.output(bump, "Normal"),
		},
	)
	graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
	return mat


def _make_grooved_orange_material(palette: CarabinerPalette) -> bpy.types.Material:
	"""Anodised volt-orange aluminium with fine bead-blast texture and deep CNC groove AO."""
	mat = bpy.data.materials.new("anodised-orange-gate")
	if mat.node_tree is None:
		mat.use_nodes = True
	graph = NodeGraph(mat.node_tree)
	coords = graph.node("ShaderNodeTexCoord")
	pos = graph.output(coords, "Object")

	# Ambient occlusion darkens inside the CNC grip grooves slightly into rich burnt orange.
	ao = graph.node("ShaderNodeAmbientOcclusion", {"Color": (*palette.orange_color, 1.0)}, samples=8)
	ao.inputs["Distance"].default_value = 0.24
	ao_fac = graph.node(
		"ShaderNodeMapRange",
		{"Value": graph.output(ao, "AO"), "From Min": 0.25, "From Max": 1.0, "To Min": 0.56, "To Max": 1.0},
	)
	tinted = graph.node("ShaderNodeVectorMath", {0: palette.orange_color, 1: graph.output(ao_fac, "Result")}, operation="SCALE")

	# Anodised bead-blast micro-grain.
	grain_noise = graph.node("ShaderNodeTexNoise", {"Vector": pos, "Scale": 85.0, "Detail": 3.0, "Roughness": 0.5})
	grain = graph.output(grain_noise, "Factor")
	rough = graph.node(
		"ShaderNodeMath",
		{0: grain, 1: 0.075, 2: palette.orange_roughness - 0.0375},
		operation="MULTIPLY_ADD",
	)
	bump = graph.node("ShaderNodeBump", {"Height": grain, "Distance": 0.0008, "Strength": 0.48})

	shader = graph.node(
		"ShaderNodeBsdfPrincipled",
		{
			"Base Color": graph.output(tinted, "Vector"),
			"Metallic": palette.orange_metallic,
			"Roughness": graph.output(rough, "Value"),
			"Coat Weight": 0.34,
			"Coat Roughness": 0.11,
			"Normal": graph.output(bump, "Normal"),
		},
	)
	graph.node("ShaderNodeOutputMaterial", {"Surface": graph.output(shader, "BSDF")})
	return mat


# ---------------------------------------------------------------------------
# Precision CNC part builders (in gate local coordinates, transformed to world)
# ---------------------------------------------------------------------------
def _gate_to_world(u: float, y: float, v: float) -> Vector:
	x = HINGE_PT[0] + u * GATE_U[0] + v * GATE_V[0]
	z = HINGE_PT[1] + u * GATE_U[1] + v * GATE_V[1]
	return Vector((x, y, z))


def _gate_dir_to_world(du: float, dy: float, dv: float) -> Vector:
	x = du * GATE_U[0] + dv * GATE_V[0]
	z = du * GATE_U[1] + dv * GATE_V[1]
	return Vector((x, dy, z)).normalized()


def _oval_profile_surface(
	stations: list[tuple[float, float, float, float, float]],
	*,
	segments: int = 96,
	origin_fn,
	dir_fn,
) -> Surface:
	"""Revolves an oval cross-section along stations (v, hw, hd, nv_w, nv_v).

	Each station defines a superellipse/oval ring scaled by (hw, hd) with accurate outward normals.
	"""
	angles = [2.0 * pi * i / segments for i in range(segments)]
	surface = Surface()
	rings = []
	for v, hw, hd, n_rad, n_ax in stations:
		ring = []
		for a in angles:
			ca, sa = cos(a), sin(a)
			# Point in local (u, y, v).
			pu, py = hw * ca, hd * sa
			# Analytic normal of ellipse (ca / hw, sa / hd) scaled by radial slope component.
			if hw > 1e-6 and hd > 1e-6:
				nu, ny = ca / hw, sa / hd
				nlen = hypot(nu, ny)
				nu, ny = nu / nlen * n_rad, ny / nlen * n_rad
			else:
				nu, ny = 0.0, 0.0
			normal = dir_fn(nu, ny, n_ax)
			ring.append(surface.vertex(origin_fn(pu, py, v), normal))
		rings.append(ring)

	for r0, r1 in zip(rings, rings[1:]):
		surface.bridge(r0, r1)
	# Cap ends with clean outward facing normals.
	start_v = stations[0][0]
	end_v = stations[-1][0]
	c0 = surface.vertex(origin_fn(0.0, 0.0, start_v), dir_fn(0.0, 0.0, -1.0))
	for i in range(segments):
		j = (i + 1) % segments
		v_a = surface.vertex(surface.vertices[rings[0][i]], dir_fn(0.0, 0.0, -1.0))
		v_b = surface.vertex(surface.vertices[rings[0][j]], dir_fn(0.0, 0.0, -1.0))
		surface.face([c0, v_b, v_a])
	c1 = surface.vertex(origin_fn(0.0, 0.0, end_v), dir_fn(0.0, 0.0, 1.0))
	for i in range(segments):
		j = (i + 1) % segments
		v_a = surface.vertex(surface.vertices[rings[-1][i]], dir_fn(0.0, 0.0, 1.0))
		v_b = surface.vertex(surface.vertices[rings[-1][j]], dir_fn(0.0, 0.0, 1.0))
		surface.face([c1, v_a, v_b])
	return surface


def _build_orange_gate_sleeve() -> Surface:
	"""Chunky anodized orange gate barrel with rounded nose dome, chamfered base, and CNC grip grooves."""
	profile: list[tuple[float, float]] = []

	# Base chamfered collar face starting at SLEEVE_START.
	base_r = 0.20
	for i in range(9):
		ang = -pi / 2 + (pi / 2) * (i / 8)
		v = SLEEVE_START + base_r + base_r * sin(ang)
		s = (SLEEVE_HALF_W - base_r + base_r * cos(ang)) / SLEEVE_HALF_W
		profile.append((v, max(0.08, s)))

	# Compute evenly spaced CNC radial grip grooves centered on the straight barrel.
	body_v0 = SLEEVE_START + base_r + 0.16
	body_v1 = SLEEVE_END - SLEEVE_HALF_W - 0.18
	groove_center = (body_v0 + body_v1) / 2.0
	groove_span = (GROOVE_COUNT - 1) * GROOVE_PITCH
	groove_starts = [groove_center - groove_span / 2.0 + i * GROOVE_PITCH for i in range(GROOVE_COUNT)]

	# Walk straight section adding crisp flat-land ridges and sharp chamfered CNC grip grooves.
	d_scale = GROOVE_DEPTH / SLEEVE_HALF_W
	chamf = 0.020
	for gv in groove_starts:
		g0 = gv - GROOVE_HALF_WIDTH
		g1 = gv + GROOVE_HALF_WIDTH
		profile.append((g0 - chamf - 0.015, 1.0))
		profile.append((g0 - chamf, 1.0))
		profile.append((g0, 1.0 - d_scale))
		profile.append((g1, 1.0 - d_scale))
		profile.append((g1 + chamf, 1.0))
		profile.append((g1 + chamf + 0.015, 1.0))

	# Clean machined seam groove separating the locking barrel from the rounded keylock nose cap.
	dome_start = SLEEVE_END - SLEEVE_HALF_W
	seam_v = dome_start - 0.10
	profile.append((seam_v - 0.035, 1.0))
	profile.append((seam_v - 0.018, 1.0 - d_scale * 0.85))
	profile.append((seam_v + 0.018, 1.0 - d_scale * 0.85))
	profile.append((seam_v + 0.035, 1.0))

	# Smooth barrel run up to the start of the rounded dome tip.
	profile.append((dome_start, 1.0))

	# Rounded hemispherical/ellipsoidal dome tip matching the SVG's iconic round gate cap.
	dome_steps = 20
	for i in range(1, dome_steps):
		ang = (pi / 2) * (i / dome_steps)
		v = dome_start + SLEEVE_HALF_W * sin(ang)
		s = cos(ang)
		profile.append((v, max(0.02, s)))

	# Convert (v, scale) pairs into stations with smooth outward normals (sharp creases at groove edges!).
	stations: list[tuple[float, float, float, float, float]] = []
	for idx, (v, s) in enumerate(profile):
		# Estimate local slope dv/ds for normal calculation.
		if idx == 0:
			dv = profile[1][0] - v
			ds = profile[1][1] - s
		elif idx == len(profile) - 1:
			dv = v - profile[idx - 1][0]
			ds = s - profile[idx - 1][1]
		else:
			dv = profile[idx + 1][0] - profile[idx - 1][0]
			ds = profile[idx + 1][1] - profile[idx - 1][1]
		n_rad = dv
		n_ax = -ds * SLEEVE_HALF_W
		nlen = hypot(n_rad, n_ax)
		if nlen < 1e-9:
			n_rad, n_ax = 1.0, 0.0
		else:
			n_rad, n_ax = n_rad / nlen, n_ax / nlen
		stations.append((v, SLEEVE_HALF_W * s, SLEEVE_HALF_D * s, n_rad, n_ax))

	return _oval_profile_surface(
		stations,
		segments=112,
		origin_fn=_gate_to_world,
		dir_fn=_gate_dir_to_world,
	)


def _build_gate_inner_shaft() -> Surface:
	"""Structural machined gate tang/core connecting the hinge clevis pin cleanly into the orange sleeve."""
	# Fits snugly inside CLEVIS_SLOT_HALF_Y (0.36 cm) and ends inside the orange sleeve.
	stations = [
		(-0.56, 0.08, 0.08, 0.3, -0.95),
		(-0.50, 0.44, 0.31, 0.6, -0.8),
		(-0.42, 0.56, 0.33, 1.0, 0.0),
		(0.08, 0.56, 0.33, 1.0, 0.0),
		(0.24, 0.46, 0.33, 0.95, 0.3),
		(0.42, 0.44, 0.33, 1.0, 0.0),
	]
	return _oval_profile_surface(
		stations,
		segments=64,
		origin_fn=_gate_to_world,
		dir_fn=_gate_dir_to_world,
	)


def _build_gate_collar() -> Surface:
	"""Machined metallic ring/collar right between the hinge tang and anodized orange sleeve."""
	r_hw, r_hd = 0.68, 0.50
	stations = [
		(0.14, 0.48, 0.36, 0.4, -0.9),
		(0.17, r_hw, r_hd, 1.0, 0.0),
		(0.27, r_hw, r_hd, 1.0, 0.0),
		(0.30, 0.58, 0.44, 0.6, 0.8),
	]
	return _oval_profile_surface(
		stations,
		segments=80,
		origin_fn=_gate_to_world,
		dir_fn=_gate_dir_to_world,
	)


def _build_tip_keylock_ring() -> Surface:
	"""Subtle dark machined slot/inset band on the orange gate nose tip hinting at the keylock receiver."""
	# Located along the very top front-right side of the orange dome cap, inside the radius.
	tip_v = SLEEVE_END - SLEEVE_HALF_W * 0.25
	stations = [
		(tip_v - 0.16, 0.18, 0.18, 1.0, 0.0),
		(tip_v + 0.05, 0.18, 0.18, 1.0, 0.0),
		(tip_v + 0.08, 0.08, 0.08, 0.2, 0.98),
	]
	return _oval_profile_surface(
		stations,
		segments=48,
		origin_fn=lambda u, y, v: _gate_to_world(u + 0.0, y, v),
		dir_fn=_gate_dir_to_world,
	)


def _build_rivet_pin() -> Surface:
	"""Turned stainless-steel hinge pivot pin with chamfered flanged dome heads on front & back faces."""
	hx, hz = float(HINGE_PT[0]), float(HINGE_PT[1])
	# Profile as (y, radius) symmetric across y = 0.
	outer_y = HALF_D + 0.06
	half_profile = [
		(0.0, PIN_RADIUS),
		(outer_y - 0.12, PIN_RADIUS),
		(outer_y - 0.10, PIN_HEAD_RADIUS - 0.05),
		(outer_y - 0.04, PIN_HEAD_RADIUS),
		(outer_y + 0.02, PIN_HEAD_RADIUS - 0.03),
		(outer_y + 0.075, PIN_HEAD_RADIUS - 0.12),
		(outer_y + 0.10, PIN_HEAD_RADIUS * 0.48),
		(outer_y + 0.11, 0.04),
	]
	full = [(y, r) for y, r in reversed(half_profile[1:])]
	full = [(-y, r) for y, r in full] + half_profile

	segments = 72
	angles = [2.0 * pi * i / segments for i in range(segments)]
	surface = Surface()
	rings = []
	for idx, (y, r) in enumerate(full):
		if idx == 0:
			dy = full[1][0] - y
			dr = full[1][1] - r
		elif idx == len(full) - 1:
			dy = y - full[idx - 1][0]
			dr = r - full[idx - 1][1]
		else:
			dy = full[idx + 1][0] - full[idx - 1][0]
			dr = full[idx + 1][1] - full[idx - 1][1]
		n_rad = dy
		n_ax = -dr
		nlen = hypot(n_rad, n_ax)
		n_rad, n_ax = (n_rad / nlen, n_ax / nlen) if nlen > 1e-9 else (1.0, 0.0)
		ring = []
		for a in angles:
			ca, sa = cos(a), sin(a)
			pt = Vector((hx + r * ca, y, hz + r * sa))
			normal = Vector((ca * n_rad, n_ax, sa * n_rad)).normalized()
			ring.append(surface.vertex(pt, normal))
		rings.append(ring)

	for r0, r1 in zip(rings, rings[1:]):
		surface.bridge(r0, r1)
	# Cap poles.
	for ring, ny in ((rings[0], -1.0), (rings[-1], 1.0)):
		center_pt = Vector((hx, full[0][0] if ny < 0 else full[-1][0], hz))
		c = surface.vertex(center_pt, Vector((0.0, ny, 0.0)))
		for i in range(segments):
			j = (i + 1) % segments
			va = surface.vertex(surface.vertices[ring[i]], Vector((0.0, ny, 0.0)))
			vb = surface.vertex(surface.vertices[ring[j]], Vector((0.0, ny, 0.0)))
			surface.face([c, vb, va] if ny < 0 else [c, va, vb])
	return surface


def _build_spring_collar_ring() -> Surface:
	"""Small stainless-steel pivot collar ring glimpsed right at the hinge tang shoulder."""
	return _oval_profile_surface(
		[
			(-0.18, 0.42, 0.35, 0.0, -1.0),
			(-0.15, 0.59, 0.355, 1.0, 0.0),
			(0.11, 0.59, 0.355, 1.0, 0.0),
			(0.14, 0.42, 0.35, 0.0, 1.0),
		],
		segments=64,
		origin_fn=_gate_to_world,
		dir_fn=_gate_dir_to_world,
	)


def _add_object(name: str, surface: Surface, material: bpy.types.Material, root: bpy.types.Object) -> bpy.types.Object:
	mesh = surface.to_mesh(name)
	mesh.materials.append(material)
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	obj.parent = root
	return obj


def _setup_lighting(rig: Rig, target: Vector, variant: str, azimuth_deg: float) -> None:
	"""Sets up the studio world sweep and the carabiner-specific softbox rig."""
	world = bpy.data.worlds.new("studio")
	bpy.context.scene.world = world
	if world.node_tree is None:
		world.use_nodes = True
	graph = NodeGraph(world.node_tree)
	coords = graph.node("ShaderNodeTexCoord")
	axes = graph.node("ShaderNodeSeparateXYZ", {"Vector": graph.output(coords, "Generated")})
	height = graph.node(
		"ShaderNodeMapRange",
		{"Value": graph.output(axes, "Z"), "From Min": -1.0, "From Max": 1.0, "To Min": 0.0, "To Max": 1.0},
	)
	ramp = graph.node("ShaderNodeValToRGB", {"Factor": graph.output(height, "Result")})
	elems = ramp.color_ramp.elements
	stops = WORLD.stops if variant == "dark" else (
		(0.00, (0.36, 0.37, 0.39)),
		(0.32, (0.48, 0.49, 0.52)),
		(0.52, (0.86, 0.87, 0.89)),
		(0.75, (0.72, 0.74, 0.77)),
		(1.00, (0.98, 0.99, 1.00)),
	)
	while len(elems) < len(stops):
		elems.new(1.0)
	for elem, (pos_v, col) in zip(elems, stops):
		elem.position = pos_v
		elem.color = (*col, 1.0)
	bg = graph.node("ShaderNodeBackground", {"Color": graph.output(ramp, "Color"), "Strength": 0.95})
	graph.node("ShaderNodeOutputWorld", {"Surface": graph.output(bg, "Background")})

	for panel in CARABINER_PANELS[variant]:
		rig._panel(panel, target, azimuth_deg)


def _assign_frame_web_attribute(frame_obj: bpy.types.Object) -> None:
	"""Stores a smooth anti-aliased float attribute `web_factor` per vertex for the recessed I-beam web."""
	mesh = frame_obj.data
	count = len(mesh.vertices)
	coords = np.empty(count * 3, dtype=np.float64)
	normals = np.empty(count * 3, dtype=np.float64)
	mesh.vertices.foreach_get("co", coords)
	mesh.vertices.foreach_get("normal", normals)
	coords = coords.reshape(-1, 3)
	normals = normals.reshape(-1, 3)

	abs_y = np.abs(coords[:, 1])
	abs_ny = np.abs(normals[:, 1])
	d_hinge = np.hypot(coords[:, 0] - float(HINGE_PT[0]), coords[:, 2] - float(HINGE_PT[1]))

	# Smoothly transition to 1.0 inside the recessed flat floor (|y| ≈ HALF_D - WEB_DEPTH = 0.47 cm).
	floor_lo = _smoothstep(HALF_D - WEB_DEPTH - 0.14, HALF_D - WEB_DEPTH - 0.05, abs_y)
	floor_hi = _smoothstep(HALF_D - 0.09, HALF_D - 0.18, abs_y)
	facing_y = _smoothstep(0.55, 0.88, abs_ny)
	away_hinge = _smoothstep(1.30, 1.75, d_hinge)
	web_factor = (floor_lo * floor_hi * facing_y * away_hinge).astype(np.float32)

	attr = mesh.attributes.new(name="web_factor", type="FLOAT", domain="POINT")
	attr.data.foreach_set("value", web_factor)


def build_and_render(
	variant: str,
	quality_name: str,
	output: Path,
	*,
	device: str = RENDER.default_device,
	view_name: str = RENDER.default_view,
	filename: str | None = None,
	resolution: tuple[int, int] | None = None,
) -> Path:
	quality = QUALITIES[quality_name]
	if resolution is not None:
		shot = Shot(
			azimuth_deg=CARABINER_SHOT.azimuth_deg,
			elevation_deg=CARABINER_SHOT.elevation_deg,
			roll_deg=CARABINER_SHOT.roll_deg,
			focal_mm=CARABINER_SHOT.focal_mm,
			framing=CARABINER_SHOT.framing,
			resolution=resolution,
			rig_azimuth_deg=CARABINER_SHOT.rig_azimuth_deg,
		)
	else:
		shot = CARABINER_SHOT

	studio = Studio(quality=quality, view=VIEWS[view_name])
	dev_label = studio.start(device)
	print(f"device: {dev_label}", flush=True)

	palette = PALETTES[variant]
	root = bpy.data.objects.new("carabiner", None)
	bpy.context.scene.collection.objects.link(root)

	# Build forged I-beam carabiner frame via high-resolution surface net SDF.
	cell = 0.036 if quality_name == "draft" else 0.022
	bounds = ((-5.0, -1.2, -6.5), (5.0, 1.2, 6.5))
	geo = Geometry(materials=None)  # type: ignore[arg-type]
	frame_surface = geo.solids.mesh(_frame_sdf, bounds, cell=cell)

	frame_mat = _make_frame_material(palette, variant)
	steel_mat = _make_metal_material(
		f"carabiner-steel-{variant}",
		palette.steel_color,
		metallic=1.0,
		roughness=palette.steel_roughness,
		coat=0.1,
		grain_scale=110.0,
		grain_depth=0.0005,
		grain_roughness=0.03,
	)
	collar_mat = _make_metal_material(
		f"carabiner-collar-{variant}",
		palette.collar_color,
		metallic=palette.collar_metallic,
		roughness=palette.collar_roughness,
		coat=0.15,
		grain_scale=85.0,
		grain_depth=0.0008,
		grain_roughness=0.04,
	)
	orange_mat = _make_grooved_orange_material(palette)

	# Remove unused empty root created by Geometry helper.
	bpy.data.objects.remove(geo.root, do_unlink=True)

	parts: list[bpy.types.Object] = []
	frame_obj = _add_object("frame", frame_surface, frame_mat, root)
	_assign_frame_web_attribute(frame_obj)
	parts.append(frame_obj)

	parts.append(_add_object("gate-sleeve", _build_orange_gate_sleeve(), orange_mat, root))
	parts.append(_add_object("gate-shaft", _build_gate_inner_shaft(), collar_mat, root))
	parts.append(_add_object("gate-collar", _build_gate_collar(), collar_mat, root))
	parts.append(_add_object("rivet-pin", _build_rivet_pin(), steel_mat, root))

	# Gather vertices for exact framing.
	collected = []
	for part in parts:
		coords = np.empty(len(part.data.vertices) * 3, dtype=np.float32)
		part.data.vertices.foreach_get("co", coords)
		collected.append(coords.reshape(-1, 3))
	points = np.concatenate(collected).astype(np.float64)
	pivot = Vector(((points.min(axis=0) + points.max(axis=0)) / 2.0).tolist())

	studio._engine.configure(shot, quality, VIEWS[view_name])
	target = studio._viewfinder.aim(shot, points, pivot)
	_setup_lighting(studio._rig, target, variant, shot.rig_azimuth_deg or shot.azimuth_deg)

	output.mkdir(parents=True, exist_ok=True)
	out_name = filename or f"carabiner-{variant}-{quality_name}.png"
	out_path = output / out_name
	seconds = studio.capture(out_path)
	print(f"rendered {out_path} in {seconds:.1f} s", flush=True)
	return out_path


def _parse_args() -> argparse.Namespace:
	argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
	parser = argparse.ArgumentParser(description="Render the 3D LendLoop carabiner logo.")
	parser.add_argument("--variant", default="dark", choices=list(PALETTES))
	parser.add_argument("--quality", default="draft", choices=list(QUALITIES))
	parser.add_argument("--output", required=True, type=Path)
	parser.add_argument("--device", default=RENDER.default_device, choices=RENDER.devices)
	parser.add_argument("--view", default=RENDER.default_view, choices=list(VIEWS))
	parser.add_argument("--filename", default=None)
	return parser.parse_args(argv)


if __name__ == "__main__":
	args = _parse_args()
	build_and_render(
		args.variant,
		args.quality,
		args.output.resolve(),
		device=args.device,
		view_name=args.view,
		filename=args.filename,
	)
