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
	default_view: str = "standard"
	#: Quality used when the command line does not pick one.
	default_quality: str = "draft"
	#: What --device accepts: the graphics chip or the processor.
	devices: tuple[str, ...] = ("graphics", "processor")
	#: Device Cycles renders on when the command line does not pick one.
	default_device: str = "graphics"
	#: Processor cores a processor render leaves to the rest of the Mac.
	free_cores: int = 2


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
		# Filmic highlight roll-off with a firm toe, for comparison. Greys and tints shift.
		"agx": ("AgX", "AgX - Medium High Contrast"),
		# Plain display transform, so a finish keeps its own colour. The default.
		# The studio's tone curve rolls highlights off just under white.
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
	turn_long_edges: tuple[int, int] = (2000, 900)
	#: Long edges of the small stills, which feed list discs of 40px and thumbnails of 112px in the app (pixels).
	small_long_edges: tuple[int, int, int] = (224, 112, 56)
	#: Border kept around the opaque area of a turn frame, in render pixels.
	turn_crop_padding: int = 2
	#: File that says where each trimmed turn frame sits, relative to the web folder.
	turn_manifest: str = "drill/turn.json"


#: How final renders become web files.
PUBLISH = PublishSettings()

#: The two large stills of each tool, as long edges (pixels). The key names the web folder.
STILL_LONG_EDGES = MappingProxyType(
	{
		# The drill, shown largest.
		"drill": (2000, 1000),
		# The torch.
		"torch": (1600, 800),
		# The sander.
		"sander": (1400, 700),
		# The tape measure.
		"tape-measure": (1700, 800),
		# The socket set, the widest of the five.
		"socket-set": (2200, 1100),
		# The ladders.
		"stepladder": (1600, 800),
		"extension-ladder": (1600, 800),
		"roof-ladder": (1600, 800),
		# The garden, the car and the camp.
		"wheelbarrow": (1600, 800),
		"watering-can": (1600, 800),
		"car-ramps": (1600, 800),
		"trolley-jack": (1600, 800),
		"tent": (1600, 800),
		"cool-box": (1600, 800),
		# The preserving pan, which is drawn less wide.
		"preserving-pan": (1400, 700),
		# The saws and the machines of the garden and the house. The washer is drawn less wide.
		"jigsaw": (1600, 800),
		"circular-saw": (1600, 800),
		"hedge-trimmer": (1600, 800),
		"pressure-washer": (1456, 728),
		"carpet-cleaner": (1600, 800),
		# The kitchen, the camp stove and the hand tools.
		"stand-mixer": (1600, 800),
		"pasta-machine": (1600, 800),
		"camp-stove": (1600, 800),
		"claw-hammer": (1600, 800),
		"hand-plane": (1600, 800),
	}
)

#: Every web file with the final render it is made from.
WEB_IMAGES: tuple[WebImage, ...] = (
	*(
		WebImage(f"{tool}-hero-final.png", f"{tool}/still-{edge}.webp", edge)
		for tool, large_edges in STILL_LONG_EDGES.items()
		for edge in (*large_edges, *PUBLISH.small_long_edges)
	),
	*(
		WebImage(f"drill-turntable-final/frame-{frame:03d}.png", f"drill/turn-{edge}/{frame:02d}.webp", edge, frame)
		for edge in PUBLISH.turn_long_edges
		for frame in range(PUBLISH.turn_frames)
	),
)
