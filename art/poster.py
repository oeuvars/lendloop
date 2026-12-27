"""Renders the exploded drill poster artwork for the sign-in page.

blender --background --python art/poster.py -- --quality draft --output DIR
"""

from __future__ import annotations

import argparse
import json
import sys
from math import cos, radians, sin
from pathlib import Path

import bpy  # noqa: F401  (must load before mathutils and addon_utils)
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

# Allow importing sibling modules from `art/` when invoked via `blender --python art/poster.py`.
ART_DIR = str(Path(__file__).resolve().parent)
if ART_DIR not in sys.path:
	sys.path.insert(0, ART_DIR)

from constants import QUALITIES, RENDER, VIEWS  # noqa: E402
from geometry import Geometry  # noqa: E402
from materials import Materials  # noqa: E402
from shared_types import Fit, Shot  # noqa: E402
from studio import Studio  # noqa: E402
from tools.drill import Drill  # noqa: E402
from tools.drill.constants import BARREL, BATTERY, BIT, CHUCK, COLLAR, HANDLE, TRIGGER  # noqa: E402

#: Poster camera: steeper isometric roll so the exploded axis flows down a tall sign-in column.
POSTER_SHOT = Shot(
	azimuth_deg=32.0,
	elevation_deg=12.0,
	roll_deg=35.0,
	focal_mm=120.0,
	framing=Fit(margin=0.05, sweep_deg=0.0, steps=1),
	resolution=(1400, 1750),
	panel_gains=(("front-card", 0.75), ("chuck-card", 1.0), ("fill-card", 4.2), ("accent-card", 2.0)),
	panel_links=(
		("front-card", ("handle", "battery", "trigger")),
		("fill-card", ("barrel", "handle-near", "handle-far", "battery-upper")),
		("accent-card", ("trigger",)),
	),
)

#: Exploded offsets in centimetres, keyed by object name prefix or exact name.
COLLAR_SHIFT = (-3.1, 0.0, 0.0)
CHUCK_SPINDLE_SHIFT = (-4.7, 0.0, 0.0)
CHUCK_SHIFT = (-6.3, 0.0, 0.0)
JAW_SHIFT_X = -9.1
JAW_RADIAL_SPREAD = 0.68
JAW_TWIST_DEG = 32.0
BIT_SHIFT = (-12.5, 0.0, 0.0)
TRIGGER_SHIFT = (-3.4, 0.0, 0.0)
BATTERY_UPPER_SHIFT = (0.0, 0.0, -2.3)
BATTERY_LOWER_SHIFT = (0.0, 0.0, -4.4)


def _offset_for(name: str) -> Vector:
	if name == "bit":
		return Vector(BIT_SHIFT)
	if name.startswith("jaw-"):
		index = int(name.split("-")[1])
		theta = radians(CHUCK.jaw_angle_deg + JAW_TWIST_DEG + 360.0 / CHUCK.jaw_count * index)
		# The bore's v axis is -Y and w axis is +Z (see art/tools/drill/axis.py).
		return Vector((JAW_SHIFT_X, -cos(theta) * JAW_RADIAL_SPREAD, sin(theta) * JAW_RADIAL_SPREAD))
	if name in ("chuck-flange", "chuck-lip", "chuck-knurl", "chuck-cone", "chuck-nose", "chuck-mouth"):
		return Vector(CHUCK_SHIFT)
	if name == "chuck-spindle":
		return Vector(CHUCK_SPINDLE_SHIFT)
	if name == "collar-index" or name == "collar-spindle":
		return Vector((0.0, 0.0, 0.0))
	if name.startswith("collar"):
		return Vector(COLLAR_SHIFT)
	if name == "trigger":
		return Vector(TRIGGER_SHIFT)
	if name == "battery-upper":
		return Vector(BATTERY_UPPER_SHIFT)
	if name.startswith("battery-"):
		return Vector(BATTERY_LOWER_SHIFT)
	return Vector((0.0, 0.0, 0.0))


def _bake_offset(obj: bpy.types.Object, offset: Vector, twist_x_deg: float = 0.0) -> None:
	if offset.length_squared == 0.0 and twist_x_deg == 0.0:
		return
	mesh = obj.data
	count = len(mesh.vertices)
	coords = np.empty(count * 3, dtype=np.float32)
	mesh.vertices.foreach_get("co", coords)
	coords = coords.reshape(-1, 3)
	if twist_x_deg != 0.0:
		angle = radians(twist_x_deg)
		c, s = cos(angle), sin(angle)
		y, z = coords[:, 1].copy(), coords[:, 2].copy()
		coords[:, 1] = c * y + s * z
		coords[:, 2] = -s * y + c * z
	coords = coords + np.array((offset.x, offset.y, offset.z), dtype=np.float32)
	mesh.vertices.foreach_set("co", coords.ravel())
	mesh.update()


def _project_guides(scene: bpy.types.Scene, camera: bpy.types.Object) -> dict:
	def pt(x: float, y: float, z: float) -> list[float]:
		ndc = world_to_camera_view(scene, camera, Vector((x, y, z)))
		return [round(float(ndc.x), 5), round(float(1.0 - ndc.y), 5)]

	trigger_z = (TRIGGER.span[0] + TRIGGER.span[1]) / 2.0
	bat_x = BATTERY.center_x
	handle_bottom = BATTERY.upper_span[1] + 0.04
	return {
		"resolution": list(POSTER_SHOT.resolution),
		"bore": {
			"bitTip": pt(BIT.tip + BIT_SHIFT[0] - 0.8, 0.0, 0.0),
			"bitBase": pt(BIT.base + BIT_SHIFT[0], 0.0, 0.0),
			"jaws": pt(-6.55 + JAW_SHIFT_X, 0.0, 0.0),
			"chuckFront": pt(CHUCK.nose_end + CHUCK_SHIFT[0], 0.0, 0.0),
			"chuckRear": pt(CHUCK.flange_span[1] + CHUCK_SHIFT[0], 0.0, 0.0),
			"collarFront": pt(COLLAR.span[0] + COLLAR_SHIFT[0], 0.0, 0.0),
			"collarRear": pt(COLLAR.span[1] + COLLAR_SHIFT[0], 0.0, 0.0),
			"barrelFront": pt(0.0, 0.0, 0.0),
			"barrelRear": pt(BARREL.end + 0.6, 0.0, 0.0),
		},
		"jaws": [
			pt(
				-6.55 + JAW_SHIFT_X,
				-cos(radians(CHUCK.jaw_angle_deg + JAW_TWIST_DEG + 360.0 / CHUCK.jaw_count * i))
				* (0.48 + JAW_RADIAL_SPREAD),
				sin(radians(CHUCK.jaw_angle_deg + JAW_TWIST_DEG + 360.0 / CHUCK.jaw_count * i))
				* (0.48 + JAW_RADIAL_SPREAD),
			)
			for i in range(CHUCK.jaw_count)
		],
		"trigger": {
			"recess": pt(HANDLE.core_front + 0.1, 0.0, trigger_z),
			"back": pt(HANDLE.core_front + TRIGGER_SHIFT[0], 0.0, trigger_z),
			"front": pt(TRIGGER.front + TRIGGER_SHIFT[0] - 0.4, 0.0, trigger_z),
		},
		"battery": {
			"handleCenter": pt(bat_x, 0.0, handle_bottom),
			"upperTop": pt(bat_x, 0.0, BATTERY.upper_span[1] + BATTERY_UPPER_SHIFT[2]),
			"upperBottom": pt(bat_x, 0.0, BATTERY.upper_span[0] + BATTERY_UPPER_SHIFT[2]),
			"lowerTop": pt(bat_x, 0.0, BATTERY.lower_span[1] + BATTERY_LOWER_SHIFT[2]),
			"lowerBottom": pt(bat_x, 0.0, BATTERY.lower_span[0] + BATTERY_LOWER_SHIFT[2] - 0.5),
		},
		"barrelCenter": pt(BARREL.end * 0.48, 0.0, 0.0),
	}


def _parse_args() -> argparse.Namespace:
	argv = sys.argv
	argv = argv[argv.index("--") + 1 :] if "--" in argv else []
	parser = argparse.ArgumentParser(description="Render the exploded drill poster artwork.")
	parser.add_argument("--quality", default=RENDER.default_quality, choices=list(QUALITIES))
	parser.add_argument("--output", required=True, type=Path)
	parser.add_argument("--font", help="Font file for markings")
	parser.add_argument("--device", default=RENDER.default_device, choices=RENDER.devices)
	parser.add_argument("--guides", type=Path, help="Optional JSON path for projected guide coordinates")
	parser.add_argument("--blend", type=Path, help="Optional path to save the Blender scene")
	return parser.parse_args(argv)


def main() -> None:
	args = _parse_args()
	output = args.output.resolve()
	output.mkdir(parents=True, exist_ok=True)
	studio = Studio(quality=QUALITIES[args.quality], view=VIEWS[RENDER.default_view])
	device = studio.start(args.device)
	print(f"device: {device}", flush=True)

	geometry = Geometry(Materials(clay=False), font_path=args.font)
	Drill(geometry).build()

	for obj in geometry.objects:
		twist = JAW_TWIST_DEG if obj.name.startswith("jaw-") else 0.0
		_bake_offset(obj, _offset_for(obj.name), twist_x_deg=twist)

	studio.stage(POSTER_SHOT, root=geometry.root, parts=geometry.objects)

	if args.guides:
		guides = _project_guides(bpy.context.scene, bpy.context.scene.camera)
		args.guides.parent.mkdir(parents=True, exist_ok=True)
		args.guides.write_text(json.dumps(guides, indent=2) + "\n")
		print(f"wrote guides to {args.guides}", flush=True)

	if args.blend:
		args.blend.parent.mkdir(parents=True, exist_ok=True)
		bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()))
		print(f"saved scene to {args.blend}", flush=True)

	target = output / f"drill-exploded-{args.quality}.png"
	seconds = studio.capture(target)
	print(f"rendered {target} in {seconds:.1f} s", flush=True)


if __name__ == "__main__":
	main()
