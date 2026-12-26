"""Renders product images of a tool.

python art/render.py --tool drill --shot hero --quality draft --output DIR
"""

from __future__ import annotations

import argparse
from pathlib import Path

import bpy  # noqa: F401  (must load before the modules that use mathutils and addon_utils)

from constants import QUALITIES, RENDER, VIEWS
from geometry import Geometry
from materials import Materials
from shared_types import Shot
from studio import Studio
from tools import Workbench


class Renderer:
	"""Runs one render job from the command line."""

	def __init__(self) -> None:
		self.workbench = Workbench()

	def run(self) -> None:
		parser = self._parser()
		arguments = parser.parse_args()
		model = self.workbench.model(arguments.tool)
		if arguments.shot not in model.shots:
			parser.error(f"--shot must be one of {', '.join(model.shots)}")
		shot: Shot = model.shots[arguments.shot]

		output = arguments.output.resolve()
		jobs = self._jobs(arguments, shot, output)
		if not jobs:
			return

		studio = Studio(quality=QUALITIES[arguments.quality], view=VIEWS[arguments.view])
		device = studio.start(arguments.device)
		print(f"device: {device}", flush=True)
		geometry = Geometry(Materials(clay=shot.clay), font_path=arguments.font)
		model(geometry).build()
		studio.stage(shot, root=geometry.root, parts=geometry.objects)

		for frame, path in jobs:
			studio.turn(frame)
			seconds = studio.capture(path)
			print(f"rendered {path} in {seconds:.1f} s", flush=True)

	def _jobs(self, arguments: argparse.Namespace, shot: Shot, output: Path) -> list[tuple[int, Path]]:
		"""Frame numbers and files to write. Turntable frames that exist are skipped."""
		name = f"{arguments.tool}-{arguments.shot}-{arguments.quality}"
		if arguments.view != RENDER.default_view:
			name = f"{name}-{arguments.view}"

		if shot.frame_count == 1:
			output.mkdir(parents=True, exist_ok=True)
			return [(0, output / f"{name}.png")]

		folder = output / name
		folder.mkdir(parents=True, exist_ok=True)
		first, last = 0, shot.frame_count
		if arguments.frames:
			start, _, stop = arguments.frames.partition(":")
			first = int(start or 0)
			last = min(int(stop or shot.frame_count), shot.frame_count)
		jobs = []
		for frame in range(first, last):
			path = folder / f"frame-{frame:03d}.png"
			if path.exists():
				print(f"skipped {path}, already rendered (0.0 s)", flush=True)
				continue
			jobs.append((frame, path))
		return jobs

	def _parser(self) -> argparse.ArgumentParser:
		parser = argparse.ArgumentParser(description="Render product images of a tool.")
		parser.add_argument("--tool", required=True, choices=self.workbench.names())
		parser.add_argument(
			"--shot", required=True, help="hero for every tool. The drill also has turntable and clay"
		)
		parser.add_argument("--quality", default=RENDER.default_quality, choices=list(QUALITIES))
		parser.add_argument("--output", required=True, type=Path, help="Folder for the images")
		parser.add_argument("--frames", help="Turntable frame range as start:stop, stop excluded")
		parser.add_argument("--view", default=RENDER.default_view, choices=list(VIEWS), help="View transform")
		parser.add_argument("--font", help="Font file for the markings instead of Blender's built in font")
		parser.add_argument(
			"--device", default=RENDER.default_device, choices=RENDER.devices, help="What Cycles renders on"
		)
		return parser


if __name__ == "__main__":
	Renderer().run()
