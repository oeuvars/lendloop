"""Writes the web images from the final renders.

The whole workflow, run from the repository root. python is an interpreter with
bpy 5.3.1 and numpy, cwebp must be on the PATH, and RENDERS is any folder
outside the repository.

1. After a change to a model, the lights or a camera, remove
   RENDERS/drill-turntable-final. Frames that already exist are not rendered again.
2. Render the still of each tool.
   python art/render.py --tool drill --shot hero --quality final --output RENDERS
   python art/render.py --tool torch --shot hero --quality final --output RENDERS
   python art/render.py --tool sander --shot hero --quality final --output RENDERS
   python art/render.py --tool tape-measure --shot hero --quality final --output RENDERS
   python art/render.py --tool socket-set --shot hero --quality final --output RENDERS
   The other tools are rendered on the processor, where every run gives the same picture.
   TOOL is each of stepladder, extension-ladder, roof-ladder, wheelbarrow, watering-can,
   car-ramps, trolley-jack, tent, cool-box, preserving-pan, jigsaw, circular-saw,
   hedge-trimmer, pressure-washer, carpet-cleaner, stand-mixer, pasta-machine, camp-stove,
   claw-hammer and hand-plane.
   python art/render.py --tool TOOL --shot hero --quality final --device processor --output RENDERS
3. Render the turn of the drill. --frames start:stop renders it in batches.
   python art/render.py --tool drill --shot turntable --quality final --output RENDERS
4. Write the web files into public/renders.
   python art/publish.py RENDERS

Each hero render becomes five transparent stills with the framing of the render.
Two are large, for the page. Three are small, for list discs and thumbnails.

Each turn frame is trimmed to its opaque area, and drill/turn.json records where
it sat, as fractions of the full frame. The page needs that file to draw the turn,
so the turn is all or nothing. While any frame is missing, a run writes the stills
and leaves the turn's files and drill/turn.json as they are.
"""

from __future__ import annotations

import argparse
import json
import shutil
import struct
import subprocess
from pathlib import Path

import bpy
import numpy

from constants import PUBLISH, WEB_IMAGES
from shared_types import Crop, WebImage


class Publisher:
	"""Encodes each listed render with cwebp and reports the sizes."""

	def __init__(self, renders: Path, output: Path) -> None:
		self.renders = renders
		self.output = output
		encoder = shutil.which(PUBLISH.encoder)
		if encoder is None:
			raise SystemExit(f"{PUBLISH.encoder} is not on the PATH")
		self._encoder = encoder
		self._crops: dict[Path, Crop] = {}

	def publish(self, images: tuple[WebImage, ...]) -> None:
		total = 0
		written = 0
		missing: dict[str, None] = {}
		boxes: dict[int, dict[str, float]] = {}
		absent_frames = {
			image.turn_frame
			for image in images
			if image.turn_frame is not None and not (self.renders / image.source).is_file()
		}
		for image in images:
			source = self.renders / image.source
			if not source.is_file():
				missing[image.source] = None
				continue
			if image.turn_frame is not None and absent_frames:
				continue
			crop = None
			if image.turn_frame is not None:
				crop = self._opaque_area(source)
				boxes[image.turn_frame] = self._box(source, crop)
			size = self._encode(source, self.output / image.target, image.long_edge, crop)
			print(f"{self.output / image.target}  {size / 1024:.1f} KiB")
			total += size
			written += 1
		for name in missing:
			print(f"missing {self.renders / name}, skipped")
		if absent_frames:
			print(
				f"{len(absent_frames)} of {PUBLISH.turn_frames} turn frames missing, "
				f"the turn's files and {self.output / PUBLISH.turn_manifest} left untouched"
			)
		else:
			self._write_manifest(boxes)
		print(f"{written} files, {total / 1024:.1f} KiB in total, {len(missing)} inputs missing")

	def _write_manifest(self, boxes: dict[int, dict[str, float]]) -> None:
		"""Writes turn.json from the box of every turn frame."""
		manifest = self.output / PUBLISH.turn_manifest
		frames = [boxes[frame] for frame in range(PUBLISH.turn_frames)]
		manifest.parent.mkdir(parents=True, exist_ok=True)
		manifest.write_text(json.dumps({"frames": frames}, separators=(",", ":")) + "\n")

	def _opaque_area(self, source: Path) -> Crop:
		"""The rectangle that holds every pixel with any coverage, plus the padding."""
		if source in self._crops:
			return self._crops[source]
		image = bpy.data.images.load(str(source))
		width, height = image.size
		pixels = numpy.empty(width * height * 4, dtype=numpy.float32)
		image.pixels.foreach_get(pixels)
		bpy.data.images.remove(image)
		# Blender stores rows from the bottom up.
		opaque = pixels[3::4].reshape(height, width)[::-1] > 0
		columns = numpy.flatnonzero(opaque.any(axis=0))
		rows = numpy.flatnonzero(opaque.any(axis=1))
		if columns.size == 0:
			raise SystemExit(f"{source} is fully transparent")
		padding = PUBLISH.turn_crop_padding
		left = max(int(columns[0]) - padding, 0)
		top = max(int(rows[0]) - padding, 0)
		right = min(int(columns[-1]) + 1 + padding, width)
		bottom = min(int(rows[-1]) + 1 + padding, height)
		self._crops[source] = Crop(left, top, right - left, bottom - top)
		return self._crops[source]

	def _box(self, source: Path, crop: Crop) -> dict[str, float]:
		"""The crop as fractions of the full frame."""
		width, height = self._dimensions(source)
		return {
			"x": round(crop.x / width, 6),
			"y": round(crop.y / height, 6),
			"width": round(crop.width / width, 6),
			"height": round(crop.height / height, 6),
		}

	def _encode(self, source: Path, target: Path, long_edge: int, crop: Crop | None) -> int:
		"""Writes one WebP and returns its size in bytes."""
		target.parent.mkdir(parents=True, exist_ok=True)
		command = [
			self._encoder,
			"-quiet",
			"-q",
			str(PUBLISH.quality),
			"-alpha_q",
			str(PUBLISH.alpha_quality),
			"-m",
			str(PUBLISH.method),
		]
		width, height = self._dimensions(source)
		scale = long_edge / max(width, height)
		if crop is not None:
			# cwebp crops before it resizes.
			command += ["-crop", str(crop.x), str(crop.y), str(crop.width), str(crop.height)]
			width, height = crop.width, crop.height
		if scale != 1:
			command += ["-resize", str(round(width * scale)), str(round(height * scale))]
		subprocess.run([*command, str(source), "-o", str(target)], check=True)
		return target.stat().st_size

	def _dimensions(self, source: Path) -> tuple[int, int]:
		"""Width and height from the PNG header."""
		with source.open("rb") as stream:
			header = stream.read(24)
		return struct.unpack(">II", header[16:24])


def main() -> None:
	parser = argparse.ArgumentParser(description="Write the web images from the final renders.")
	parser.add_argument("renders", type=Path, help="Folder that holds the final PNG renders")
	repository = Path(__file__).resolve().parent.parent
	parser.add_argument("--output", type=Path, default=repository / PUBLISH.output, help="Web folder")
	arguments = parser.parse_args()
	Publisher(arguments.renders.resolve(), arguments.output.resolve()).publish(WEB_IMAGES)


if __name__ == "__main__":
	main()
