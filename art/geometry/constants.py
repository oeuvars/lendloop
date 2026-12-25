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
	#: Steps of the edge and of the face of a domed end.
	dome_steps: int = 16
	#: Segments around a surface of revolution.
	lathe_segments: int = 192
	#: Edges sharper than this stay hard on knurls, flutes and drill bits (degrees).
	crease_deg: float = 32.0
	#: Height of printed markings above the surface they sit on.
	print_lift: float = 0.004
	#: Longest chord of a marking wrapped around a cylinder.
	print_step: float = 0.05
	#: Distance between cross sections along a twist drill.
	bit_row_step: float = 0.03
	#: Segments in one turn of coiled wire.
	coil_segments: int = 16
	#: Segments around coiled wire.
	wire_segments: int = 8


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
	#: Distance under which two points of a glyph outline are one, in font units.
	contour_merge: float = 1e-4
	#: Least cosine used at a corner while growing an outline, which limits how far a sharp corner reaches.
	miter_floor: float = 0.5


#: The face used for printed markings.
TYPEFACE = Typeface()


@dataclass(frozen=True)
class BitCrossSection:
	"""Cross section of a two flute twist drill."""

	#: Spans of half a turn as (start, end, columns): flute, land, step, clearance and heel.
	spans: tuple = ((0.0, 0.56, 40), (0.56, 0.66, 6), (0.66, 0.70, 3), (0.70, 0.94, 16), (0.94, 1.0, 5))


#: Cross section of a two flute twist drill.
CROSS_SECTION = BitCrossSection()


@dataclass(frozen=True)
class Tolerances:
	"""Sizes below which the builders treat two things as one."""

	#: Distance under which two points of a profile or a triangulation coincide (cm).
	coincident: float = 1e-7
	#: Length under which a radius, a step or a gap counts as nothing (cm).
	point: float = 1e-6
	#: Twice the area under which a triangle is a sliver (square units of the sheet).
	area: float = 1e-10


#: Sizes below which the builders treat two things as one.
TOLERANCE = Tolerances()


@dataclass(frozen=True)
class OutlineSettings:
	"""Filleting of 2D outlines."""

	#: Turn below which a corner counts as straight (radians).
	straight_turn: float = 1e-4
	#: Largest share of a side that a fillet may take when the next corner is filleted too.
	shared_reach: float = 0.499
	#: Largest share of a side that a fillet may take when the next corner is not filleted.
	free_reach: float = 0.999
	#: Fewest steps of a fillet.
	fewest_steps: int = 3


#: Filleting of 2D outlines.
OUTLINE = OutlineSettings()


@dataclass(frozen=True)
class KnurlSettings:
	"""Shape of the ends of a knurled ring."""

	#: Radial drop of the chamfer at each end, in tooth depths.
	end_chamfer: float = 1.4


#: Shape of the ends of a knurled ring.
KNURL = KnurlSettings()


@dataclass(frozen=True)
class BitShape:
	"""Proportions of a two flute twist drill."""

	#: Included angle of the point (degrees).
	point_angle_deg: float = 118.0
	#: Depth of a flute as a share of the radius.
	flute_depth: float = 0.55
	#: Depth of the body clearance as a share of the radius.
	clearance: float = 0.06
	#: Length over which the flutes run out into the shank (cm).
	runout: float = 0.7
	#: Rows of the mesh along the point.
	point_rows: int = 32
	#: Distance between the samples that give a surface normal (cm).
	probe: float = 0.002
	#: Nearest that a sample comes to the tip (cm).
	tip_margin: float = 1e-4


#: Proportions of a two flute twist drill.
BIT_SHAPE = BitShape()


@dataclass(frozen=True)
class SlicingSettings:
	"""Tolerances of cutting a sheet into columns."""

	#: Share of a column within which a cut at the end of the sheet is left out.
	margin: float = 0.001
	#: Distance under which vertices are one (cm).
	merge: float = 0.0001


#: Tolerances of cutting a sheet into columns.
SLICING = SlicingSettings()


@dataclass(frozen=True)
class SliderSettings:
	"""Edges of a slider and its grip lines."""

	#: Edge radius of the foot, hidden in the slot (cm).
	foot: float = 0.01
	#: Radius of the lip of a grip line (cm).
	line_lip: float = 0.012
	#: Corner radius of a grip line as a share of its width.
	line_corner: float = 0.45


#: Edges of a slider and its grip lines.
SLIDER = SliderSettings()


@dataclass(frozen=True)
class PerforationSettings:
	"""Resolution of the holes of a perforated sheet."""

	#: Segments around a hole.
	segments: int = 40
	#: Depth of wall below the chamfer that keeps the sheet's finish. Deeper wall belongs to the floors.
	lit_wall: float = 0.09


#: Resolution of the holes of a perforated sheet.
PERFORATION = PerforationSettings()
