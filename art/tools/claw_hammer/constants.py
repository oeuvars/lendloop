"""Dimensions and camera shots of the claw hammer.

Units are cm. The handle lies on the X axis with the head at its left end. The head
stands across it: the striking face looks toward -Z, the claw toward +Z. The cheek
with the print faces -Y.
"""

from __future__ import annotations

from dataclasses import dataclass
from types import MappingProxyType

from shared_types import Fit, Shot


@dataclass(frozen=True)
class HandleDimensions:
	"""The oval wooden handle."""

	#: (place along X, half size along Z, half size along Y), joined by one smooth curve.
	stations: tuple[tuple[float, float, float], ...] = (
		(-1.75, 1.30, 0.85),
		(1.7, 1.35, 0.90),
		(4.0, 1.42, 1.02),
		(8.0, 1.32, 1.02),
		(13.0, 1.58, 1.22),
		(18.0, 1.92, 1.46),
		(22.0, 1.82, 1.38),
		(24.3, 1.92, 1.46),
	)
	#: The end that shows in the eye of the head.
	start: float = -1.75
	#: Rear end of the handle, on the surface of the dipped tip.
	end: float = 25.5
	#: Where the bare wood ends, hidden under the lacquer.
	wood_end: float = 11.8
	#: Edge radius of the sawn end in the eye.
	start_edge: float = 0.07


#: The handle.
HANDLE = HandleDimensions()


@dataclass(frozen=True)
class CoatDimensions:
	"""The lacquered grip and the dipped tip over the wood."""

	#: Where the off-white grip begins.
	grip_start: float = 11.5
	#: Where the grip ends, hidden under the tip.
	grip_end: float = 24.15
	#: How far the grip stands proud of the wood.
	grip_proud: float = 0.04
	#: Where the orange tip begins.
	tip_start: float = 23.82
	#: How far the tip stands proud of the wood.
	tip_proud: float = 0.07
	#: Radius of the front edge of a coat, as if it was dipped.
	dip_edge: float = 0.06
	#: How far the first ring of a coat lies inside what is under it, so that no two surfaces coincide.
	tuck: float = 0.012
	#: Radius of the edge of the rear end.
	end_edge: float = 0.6
	#: How far the middle of the rear end bulges past that edge.
	end_crown: float = 0.1


#: The coats on the handle.
COATS = CoatDimensions()


@dataclass(frozen=True)
class HandleMesh:
	"""Tessellation of the handle."""

	#: Segments round the oval.
	segments: int = 144
	#: Largest step between rings along the handle.
	spacing: float = 0.2
	#: Steps of a rounded edge.
	round_steps: int = 8
	#: Rings across a flat or domed end.
	face_steps: int = 10
	#: Width of the band inside the edge of a flat end that keeps its shading flat.
	guard: float = 0.012
	#: Edges sharper than this stay hard (degrees).
	crease_deg: float = 50.0


#: Tessellation of the handle.
HANDLE_MESH = HandleMesh()


@dataclass(frozen=True)
class WedgeDimensions:
	"""The steel wedge driven into the sawn end."""

	#: Length of the wedge, along the long way of the eye.
	length: float = 1.8
	#: Width of the wedge.
	width: float = 0.22
	#: Turn of the wedge out of upright (degrees).
	turn_deg: float = 10.0
	#: How far its face stands proud of the sawn end, to show as driven in flush.
	proud: float = 0.006
	#: Depth of the slab, buried in the wood.
	depth: float = 0.12
	#: Corner radius of its face.
	corner: float = 0.05
	#: Edge radius.
	edge: float = 0.005


#: The wedge.
WEDGE = WedgeDimensions()


@dataclass(frozen=True)
class BlockDimensions:
	"""The cheek block round the eye."""

	#: Front and rear along X.
	span_x: tuple[float, float] = (-1.55, 1.55)
	#: Half of the width along Y.
	half_width: float = 1.25
	#: Bottom and top along Z.
	span_z: tuple[float, float] = (-1.7, 1.9)
	#: Edge radius.
	edge: float = 0.35


#: The cheek block.
BLOCK = BlockDimensions()


@dataclass(frozen=True)
class PollDimensions:
	"""The round neck and the poll below the block, turned about the Z axis."""

	#: Radius of the neck.
	neck_radius: float = 1.0
	#: Height at which the neck starts, buried in the block.
	neck_top: float = -1.0
	#: Height at which the neck starts to flare.
	neck_bottom: float = -3.2
	#: Height at which the flare reaches the poll.
	poll_top: float = -4.2
	#: Radius of the poll.
	radius: float = 1.55
	#: Leg of the chamfer round the striking face.
	chamfer: float = 0.18
	#: Height of the middle of the striking face.
	face: float = -5.75
	#: Radius of the sphere that crowns the striking face.
	crown_radius: float = 19.0
	#: Radius of the fillets between neck, flare and poll.
	fillet: float = 0.7
	#: Radius of the edges of the chamfer and of the crown.
	edge: float = 0.09
	#: Radius of the fillet between neck and block.
	root_fillet: float = 0.4
	#: How far the profile reaches past the axis, so that the axis lies deep inside.
	inner: float = 2.0


#: The neck and the poll.
POLL = PollDimensions()


@dataclass(frozen=True)
class ClawDimensions:
	"""The claw. Its middle line is an arc that leaves the block upward and bends toward +X."""

	#: Radius of the middle line.
	radius: float = 6.5
	#: Height at which the middle line leaves the block, at X zero.
	root_z: float = 1.9
	#: Angle of the arc from the block to the tips (degrees).
	sweep_deg: float = 63.0
	#: Thickness in side view at the root, in the middle and at the tips.
	thickness: tuple[float, float, float] = (2.3, 1.3, 0.25)
	#: Width along Y at the root and at the tips.
	widths: tuple[float, float] = (2.5, 2.9)
	#: Where the slot starts, as a share of the length.
	slot_start: float = 0.45
	#: Width of the slot at the tips.
	slot_width: float = 1.0
	#: Radius that rounds the bottom of the slot.
	slot_bottom: float = 0.07
	#: Edge radius of the slot.
	slot_edge: float = 0.09
	#: Length that the claw runs on downward into the block.
	root_reach: float = 1.2
	#: Edge radius along the sides of the claw, smaller where the claw is thin.
	edge: float = 0.24
	#: Edge radius of the tips.
	tip_edge: float = 0.1
	#: Share of the half thickness that the edge radius along the sides may take.
	edge_share: float = 0.8
	#: Radius of the fillet between claw and block in side view.
	fillet: float = 0.5


#: The claw.
CLAW = ClawDimensions()


@dataclass(frozen=True)
class EyeDimensions:
	"""The oval hole that the handle passes through."""

	#: Gap between the handle and the eye.
	gap: float = 0.035
	#: Edge radius of its mouth.
	edge: float = 0.09


#: The eye.
EYE = EyeDimensions()


@dataclass(frozen=True)
class ForgingMesh:
	"""Meshing of the head."""

	#: Size of a cell of the mesh.
	cell: float = 0.042
	#: How far the field is sampled beyond the head.
	clearance: float = 0.12
	#: Farthest the claw reaches toward +X.
	rear: float = 3.9
	#: Highest point of the claw.
	top: float = 8.0


#: Meshing of the head.
FORGING_MESH = ForgingMesh()


@dataclass(frozen=True)
class SleeveDimensions:
	"""The black paint round the middle of the head."""

	#: Lower and upper end of the paint along Z.
	span: tuple[float, float] = (-2.4, 2.4)
	#: Thickness of the paint.
	proud: float = 0.02


#: The paint.
SLEEVE = SleeveDimensions()


@dataclass(frozen=True)
class StampDimensions:
	"""The weight printed on the near cheek."""

	#: As the listing says it.
	text: str = "16 oz"
	#: Cap height.
	cap_height: float = 0.62
	#: Middle of the print as (x, z).
	center: tuple[float, float] = (0.0, 0.1)


#: The print on the cheek.
STAMP = StampDimensions()

#: Camera setups of the claw hammer.
HAMMER_SHOTS = MappingProxyType(
	{
		"hero": Shot(
			azimuth_deg=45.0,
			elevation_deg=16.0,
			roll_deg=36.0,
			focal_mm=135.0,
			framing=Fit(margin=0.03, sweep_deg=0.0, steps=1),
			resolution=(1600, 983),
			rig_azimuth_deg=-32.0,
			rig="box",
			# The front card washes the ash out and the floor card flattens the grip, so each leaves that part out.
			panel_links=(
				("front-card", ("handle-grip", "head-steel", "wedge", "stamp")),
				("under-card", ("handle-wood", "handle-tip", "head-paint", "stamp")),
			),
		),
	}
)
