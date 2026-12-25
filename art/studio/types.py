"""Contracts of the studio."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Panel:
	"""One emissive softbox, or a black flag when radiance is zero.

	Angles place the panel around the framing target, relative to the light rig
	azimuth. Positive azimuth is toward the camera's left.
	"""

	name: str
	azimuth_deg: float
	elevation_deg: float
	#: Distance from the framing target (cm).
	distance: float
	#: Size across (cm).
	width: float
	#: Size upward (cm).
	height: float
	#: Emitted radiance at the brightest point.
	radiance: float
	#: Share of the radiance left at the dim end of the gradient.
	falloff: float
	#: Share of each half width that fades out toward the edge.
	feather: float
	#: Tilts the gradient from upright toward the panel's right edge (degrees).
	gradient_deg: float = 0.0
	#: Stays out of the scene unless a shot gives it a gain.
	on_request: bool = False
	#: Lights matte surfaces.
	diffuse: bool = True
	#: Shows in reflections and through glass.
	glossy: bool = True
