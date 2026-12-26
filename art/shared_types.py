"""Contracts shared by the entry point, the studio and the tools.

This module is not named types.py because a top level file of that name
would collide with the standard library module.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Fit:
	"""Frames the whole object, including every pose of a turn."""

	#: Empty border on each side, as a fraction of the frame.
	margin: float
	#: Turn about the vertical axis that the frame must still contain (degrees).
	sweep_deg: float
	#: Number of poses sampled across the sweep.
	steps: int
	#: Centres the frame on the first pose as far as the other poses allow.
	center_first_pose: bool = False


@dataclass(frozen=True)
class Shot:
	"""One named camera setup."""

	#: Camera angle around the vertical axis. Zero faces the -Y flank, positive moves toward -X.
	azimuth_deg: float
	#: Camera height angle. Negative looks up from below.
	elevation_deg: float
	#: Camera roll. Positive turns the object clockwise in the picture.
	roll_deg: float
	#: Lens focal length (mm).
	focal_mm: float
	#: The border round the object, which sets the camera distance.
	framing: Fit
	#: Full size output (pixels).
	resolution: tuple[int, int]
	#: Turn of the object from the first frame to the last (degrees).
	turn_sweep_deg: float = 0.0
	#: Number of frames. One for a still.
	frame_count: int = 1
	#: Azimuth the light rig is built around. None follows the camera.
	rig_azimuth_deg: float | None = None
	#: Replaces every finish with neutral clay.
	clay: bool = False
	#: Light adjustments for this shot as (panel name, factor). Panels held on request need one.
	panel_gains: tuple[tuple[str, float], ...] = ()
	#: Softboxes that light only the parts whose names start with one of the given words, by name.
	panel_links: tuple[tuple[str, tuple[str, ...]], ...] = ()
	#: Name of the set of lights in RIGS of the studio.
	rig: str = "standard"


@dataclass(frozen=True)
class Quality:
	"""Sampling preset."""

	#: Longest output edge (pixels), or None for the size the shot asks for.
	long_edge: int | None
	#: Maximum path tracing samples per pixel.
	samples: int
	#: Adaptive sampling stops a pixel below this noise level.
	noise_threshold: float
	#: Denoiser quality: FAST, BALANCED or HIGH.
	denoise_quality: str


@dataclass(frozen=True)
class WebImage:
	"""One web file and the render it is made from."""

	#: PNG path inside the render folder.
	source: str
	#: WebP path inside the web folder.
	target: str
	#: Longest edge of the web file (pixels). A trimmed frame keeps the scale that gives the full frame this edge.
	long_edge: int
	#: Position in the turn. A turn frame is trimmed to its opaque area, a still is not.
	turn_frame: int | None = None


@dataclass(frozen=True)
class Crop:
	"""A rectangle of a render, measured in pixels from its top left corner."""

	x: int
	y: int
	width: int
	height: int
