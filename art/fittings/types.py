"""Contracts between the shared parts and the tools."""

from __future__ import annotations

from dataclasses import dataclass

from geometry.types import Corner
from materials.types import Finish


@dataclass(frozen=True)
class LeadRun:
	"""Where a mains lead goes. Points and headings are (x, y, z) in the tool's own space."""

	#: Point where the lead leaves the tool.
	exit: tuple[float, float, float]
	#: Direction in which it leaves.
	exit_heading: tuple[float, float, float]
	#: Points that the cable runs through, in order.
	through: tuple[tuple[float, float, float], ...]
	#: Point where the cable enters the plug.
	plug: tuple[float, float, float]
	#: Direction in which the plug points, from its cable to its pins.
	plug_heading: tuple[float, float, float]
	#: Turn of the line through both pins about the plug's axis, from upright (degrees).
	pin_roll_deg: float = 0.0
	#: Size of the sleeve, cable and plug as a share of the jigsaw's, for a tool that is built at a scale.
	size: float = 1.0


@dataclass(frozen=True)
class WheelSpec:
	"""One wheel of a tool. Points and directions are (x, y, z) in the tool's own space."""

	#: First word of the names of its parts.
	name: str
	#: Middle of the wheel.
	middle: tuple[float, float, float]
	#: Direction of the axle out of the face that shows. It is never upright.
	axle: tuple[float, float, float]
	#: Radius of the tyre.
	radius: float
	#: Width of the tyre.
	width: float
	#: Radius of the disc, where the tyre begins.
	disc_radius: float
	#: Radius of the shoulders of the tyre as a share of half its width, from 0 for square to 1 for round.
	#: A tyre that is low for its width gets no more round than its height allows.
	roundness: float
	#: Finish of the disc and its hub.
	disc_finish: Finish
	#: Grooves round the tread.
	grooves: int = 0
	#: Blocks along each shoulder. Zero leaves the shoulders whole.
	blocks: int = 0
	#: Holes in a ring in the disc.
	holes: int = 0
	#: Radius of each hole.
	hole_radius: float = 0.0
	#: Whether a valve stands out of the face that shows.
	valve: bool = False


@dataclass(frozen=True)
class TriggerSpec:
	"""What a tool decides about its trigger. The bar that it hangs from runs along X."""

	#: Front end of the paddle along X.
	front: float
	#: Rear end along X.
	rear: float
	#: Height of the underside of the bar.
	underside: float
	#: How far the lower corners of its side view hang below the bar. Rounded, they end a little higher.
	hang: float
	#: Width along Y.
	width: float
	#: Middle of the bar along Y.
	middle: float = 0.0


@dataclass(frozen=True)
class RivetSpec:
	"""One plain steel button head. Points and directions are (x, y, z) in the tool's own space."""

	#: Name of the part.
	name: str
	#: Middle of the head on the face it sits on.
	seat: tuple[float, float, float]
	#: Direction out of that face.
	outward: tuple[float, float, float]
	#: Radius of the head.
	radius: float


@dataclass(frozen=True)
class GripSpec:
	"""One black grip with ring grooves. Points and directions are (x, y, z) in the tool's own space."""

	#: Name of the part.
	name: str
	#: Point of the axis where the grip starts.
	start: tuple[float, float, float]
	#: Direction of the axis from the start to the far end.
	heading: tuple[float, float, float]
	#: Length along the axis.
	length: float
	#: Radius of the grip.
	radius: float
	#: Number of grooves round it.
	grooves: int
	#: Whether the far end is free and rounded, as on a handle. Else the rod goes on and it is eased like the start.
	free_end: bool = True


@dataclass(frozen=True)
class KnobSpec:
	"""One orange knob for a hand. Points and directions are (x, y, z) in the tool's own space."""

	#: Name of the part.
	name: str
	#: Point of the axis that the profile counts from.
	start: tuple[float, float, float]
	#: Direction of the axis. It is never upright.
	heading: tuple[float, float, float]
	#: Corners of the profile as (along the axis, radius, fillet), from the axis out and back to it.
	corners: tuple[Corner, ...]
	#: Radius within which the knob stays round. The hollows are pressed in outside it.
	round_radius: float


@dataclass(frozen=True)
class ShoeSpec:
	"""The pressed shoe of a saw. Its sole lies on Z zero and its nose points toward -X."""

	#: Front end along X.
	front: float
	#: Rear end along X.
	rear: float
	#: The two long sides, as the lower and the upper Y.
	sides: tuple[float, float]
	#: Thickness of the sheet.
	thickness: float
	#: Corner radius in plan.
	corner: float
	#: Radius that eases the cut edges of the sheet.
	edge: float
	#: Outer radius of the bend where the sheet turns up.
	bend: float
	#: How high the walls stand over the sole.
	wall: float
	#: Radius that rounds both edges of the top of a wall.
	crown: float
	#: How far behind the front end the sheet begins to curl up.
	curl: float
	#: How far the front end rises above the sole.
	lift: float
	#: Power of the curve of the curl. Above two it leaves the flat without a kink in its curvature.
	curve: float
	#: Length over which a side wall sinks into the curl, from where a front corner begins.
	runout: float
	#: Size of a cell of its mesh.
	cell: float
	#: Opposite corners, as (x, y), of the rectangle round the slot that only the sole comes into.
	clearance: tuple[tuple[float, float], tuple[float, float]]
	#: Corners that carry the outline on into a slot that is open at the front.
	notch: tuple[Corner, ...] = ()
	#: Corners of a closed slot in the sole.
	window: tuple[Corner, ...] = ()


@dataclass(frozen=True)
class BatterySpec:
	"""One battery block that hangs under a tool, its flanks toward Y and its release button on an end along X."""

	#: Front and rear along X.
	span_x: tuple[float, float]
	#: The two flanks, as the lower and the upper Y.
	span_y: tuple[float, float]
	#: Underside and top.
	span_z: tuple[float, float]
	#: Height of the off-white upper part.
	upper: float
	#: Model cm to one cm of the drill's battery, which scales the edges, the print and the button.
	scale: float
	#: -1 where the release button is on the front end, 1 where it is on the rear one.
	release_end: float = -1.0


@dataclass(frozen=True)
class ScrewSpec:
	"""One button head screw. Points and directions are (x, y, z) in the tool's own space."""

	#: Name of the part.
	name: str
	#: Middle of the head on the face it sits on.
	seat: tuple[float, float, float]
	#: Direction out of that face. It is never upright.
	outward: tuple[float, float, float]
	#: Radius of the head.
	radius: float
	#: Finish of the head.
	finish: Finish = Finish.SATIN_STEEL


@dataclass(frozen=True)
class CoilSpec:
	"""A lead or a hose that lies in a neat bundle. Points and directions are (x, y, z) in the tool's own space.

	Angles count round the heading from the coil's own first axis, which is X laid square to the
	heading, or Y where the heading runs along X. They rise counterclockwise as seen from where
	the coil looks.
	"""

	#: Middle of the ring in the plane that the bundle rests on.
	middle: tuple[float, float, float]
	#: Direction that the coil looks to, out of the plane that it rests on.
	heading: tuple[float, float, float]
	#: Mean radius of the turns.
	radius: float
	#: Radius of the cable.
	cable_radius: float
	#: Number of turns.
	turns: int
	#: Turns that lie side by side in the lowest layer, at least two.
	across: int
	#: Angle at which the line comes in, on the outside of the lowest layer.
	enter_deg: float
	#: Angle at which it goes out, outside the ring at the height of the top layer.
	leave_deg: float
	#: Whether the line runs toward falling angles.
	clockwise: bool = False
	#: Whether the turns lie side by side along the heading, as loops do that hang on a hook, and not flat.
	axial: bool = False


@dataclass(frozen=True)
class GrilleSpec:
	"""Round holes on the near flank. Places are (x, z), lengths in the tool's own units."""

	#: Middle of every hole, as a grid of perforations gives them, which may be turned.
	centers: tuple[tuple[float, float], ...]
	#: Radius of a hole.
	radius: float
	#: Width of the gap of the seam lip that cuts the holes.
	gap: float
	#: Depth of the floor of a hole under the skin.
	floor: float = 0.1
	#: How far the floor reaches past the hole.
	floor_margin: float = 0.03
	#: How far round the grille no floor of a seam lies behind the skin, which would stand in the holes.
	bed_margin: float = 0.14
	#: Segments round a floor.
	segments: int = 32
