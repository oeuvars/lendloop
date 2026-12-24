"""Tessellation settings of the geometry builders."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Tessellation:
	"""Resolution of generated meshes. Lengths are in cm."""

	#: Segments in a 90 degree fillet of a 2D outline.
	quarter_segments: int = 24
	#: Segments across the rounded edge of a slab.
	bevel_segments: int = 6
	#: Segments across the lip of a pocket.
	lip_segments: int = 3
	#: Segments around a surface of revolution.
	lathe_segments: int = 192
	#: Edges sharper than this stay hard on knurls, flutes and drill bits (degrees).
	crease_deg: float = 32.0
	#: Height of printed markings above the surface they sit on.
	print_lift: float = 0.004
	#: Longest chord of a marking wrapped around a cylinder.
	print_step: float = 0.05
	#: Loft samples between two cross sections.
	loft_samples: int = 10
	#: Distance between cross sections along a twist drill.
	bit_row_step: float = 0.03


#: Resolution of generated meshes.
TESSELLATION = Tessellation()


@dataclass(frozen=True)
class Typeface:
	"""The face used for printed markings."""

	#: File name in the fonts folder that ships with Blender.
	file: str = "Inter.woff2"
	#: Outline growth per side as a share of the cap height. Takes Regular to about Medium.
	embolden: float = 0.011
	#: Points per Bezier segment of a glyph outline.
	curve_steps: int = 9


#: The face used for printed markings.
TYPEFACE = Typeface()


@dataclass(frozen=True)
class BitCrossSection:
	"""Cross section of a two flute twist drill."""

	#: Spans of half a turn as (start, end, columns): flute, land, step, clearance and heel.
	spans: tuple = ((0.0, 0.56, 40), (0.56, 0.66, 6), (0.66, 0.70, 3), (0.70, 0.94, 16), (0.94, 1.0, 5))


#: Cross section of a two flute twist drill.
CROSS_SECTION = BitCrossSection()
