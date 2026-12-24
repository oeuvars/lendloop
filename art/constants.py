"""Constants shared across the renderer."""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Quality, WebImage


@dataclass(frozen=True)
class RenderSettings:
	"""Settings that do not change between shots."""

	#: Seed for path tracing, so a repeated render produces the same noise.
	seed: int = 7
	#: View transform used when the command line does not pick one.
	default_view: str = "agx"
	#: Quality used when the command line does not pick one.
	default_quality: str = "draft"


#: Settings that do not change between shots.
RENDER = RenderSettings()

#: Sampling presets selected with --quality.
QUALITIES = MappingProxyType(
	{
		# Fast preview at about 900 pixels.
		"draft": Quality(long_edge=900, samples=48, noise_threshold=0.03, denoise_quality="BALANCED"),
		# Full size delivery.
		"final": Quality(long_edge=None, samples=256, noise_threshold=0.006, denoise_quality="HIGH"),
	}
)

#: View transform and look selected with --view.
VIEWS = MappingProxyType(
	{
		# Filmic highlight roll-off with a firm toe. The default.
		"agx": ("AgX", "AgX - Medium High Contrast"),
		# Plain display transform, for comparison. Highlights clip.
		"standard": ("Standard", "None"),
	}
)


@dataclass(frozen=True)
class PublishSettings:
	"""How final renders become web files."""

	#: Encoder looked up on the PATH.
	encoder: str = "cwebp"
	#: Colour quality, 0 to 100.
	quality: int = 82
	#: Transparency quality, 0 to 100.
	alpha_quality: int = 90
	#: Compression effort, 0 to 6.
	method: int = 6
	#: Web folder, relative to the repository root.
	output: str = "public/renders"
	#: Frames in the drill turn.
	turn_frames: int = 48
	#: Long edges of the two turn sets the page chooses between, for the untrimmed frame (pixels).
	turn_long_edges: tuple[int, int] = (1600, 800)
	#: Border kept around the opaque area of a turn frame, in render pixels.
	turn_crop_padding: int = 2
	#: File that says where each trimmed turn frame sits, relative to the web folder.
	turn_manifest: str = "drill/turn.json"


#: How final renders become web files.
PUBLISH = PublishSettings()

#: Every web file with the final render it is made from.
WEB_IMAGES: tuple[WebImage, ...] = (
	WebImage("drill-hero-final.png", "drill/still-1800.webp", 1800),
	WebImage("drill-hero-final.png", "drill/still-900.webp", 900),
	*(
		WebImage(f"drill-turntable-final/frame-{frame:03d}.png", f"drill/turn-{edge}/{frame:02d}.webp", edge, frame)
		for edge in PUBLISH.turn_long_edges
		for frame in range(PUBLISH.turn_frames)
	),
	WebImage("drill-detail-collar-final.png", "drill/collar.webp", 900),
	WebImage("drill-detail-controls-final.png", "drill/controls.webp", 900),
	WebImage("tape-measure-hero-final.png", "tape-measure/still-1400.webp", 1400),
	WebImage("tape-measure-hero-final.png", "tape-measure/still-800.webp", 800),
	WebImage("socket-set-hero-final.png", "socket-set/still-2000.webp", 2000),
	WebImage("socket-set-hero-final.png", "socket-set/still-1000.webp", 1000),
)
