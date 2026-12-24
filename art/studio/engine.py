"""Cycles device and render settings."""

from __future__ import annotations

import bpy  # noqa: I001  (must load before addon_utils)
import addon_utils

from constants import RENDER
from shared_types import Quality, Shot

from .constants import GRADE, PATHS


class Engine:
	"""Configures Cycles for the GPU and writes compositor free PNG files."""

	def start(self) -> str:
		"""Empties the file, enables Cycles and returns the device in use."""
		bpy.ops.wm.read_factory_settings(use_empty=True)
		if "cycles" not in bpy.context.preferences.addons:
			addon_utils.enable("cycles", default_set=True)
		scene = bpy.context.scene
		scene.render.engine = "CYCLES"

		preferences = bpy.context.preferences.addons["cycles"].preferences
		try:
			preferences.compute_device_type = "METAL"
			preferences.refresh_devices()
		except TypeError:
			scene.cycles.device = "CPU"
			return "CPU"
		for device in preferences.devices:
			device.use = device.type == "METAL"
		if not any(device.use for device in preferences.devices):
			scene.cycles.device = "CPU"
			return "CPU"
		scene.cycles.device = "GPU"
		return "Metal GPU"

	def configure(self, shot: Shot, quality: Quality, view: tuple[str, str]) -> None:
		scene = bpy.context.scene
		render = scene.render
		longest = max(shot.resolution)
		scale = 1.0 if quality.long_edge is None else quality.long_edge / longest
		render.resolution_x = round(shot.resolution[0] * scale)
		render.resolution_y = round(shot.resolution[1] * scale)
		render.resolution_percentage = 100
		render.film_transparent = shot.backdrop is None
		render.use_compositing = False
		render.use_sequencer = False
		render.use_persistent_data = shot.frame_count > 1
		render.image_settings.file_format = "PNG"
		render.image_settings.color_mode = "RGBA" if shot.backdrop is None else "RGB"
		render.image_settings.color_depth = "8"

		cycles = scene.cycles
		cycles.seed = RENDER.seed
		cycles.use_animated_seed = False
		cycles.samples = quality.samples
		cycles.use_adaptive_sampling = True
		cycles.adaptive_threshold = quality.noise_threshold
		cycles.max_bounces = PATHS.max_bounces
		cycles.diffuse_bounces = PATHS.diffuse_bounces
		cycles.glossy_bounces = PATHS.glossy_bounces
		cycles.sample_clamp_indirect = PATHS.clamp_indirect
		cycles.use_denoising = True
		cycles.denoiser = "OPENIMAGEDENOISE"
		cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
		cycles.denoising_prefilter = "ACCURATE"
		if hasattr(cycles, "denoising_quality"):
			cycles.denoising_quality = quality.denoise_quality
		if hasattr(cycles, "denoising_use_gpu"):
			cycles.denoising_use_gpu = cycles.device == "GPU"

		settings = scene.view_settings
		settings.view_transform, look = view
		settings.look = look
		settings.exposure = GRADE.exposure
		settings.gamma = 1.0
