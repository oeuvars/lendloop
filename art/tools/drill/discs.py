"""The black disc on each flank: gear selector on -Y, service disc and rating on +Y."""

from __future__ import annotations

from math import asin

from geometry import Geometry
from geometry.types import Frame, Grip, Pocket
from materials.types import Finish

from .axis import Axis
from .constants import BARREL, DISC


class Discs:
	"""Both flank discs and what sits on them."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self.axis = axis

	def build(self) -> None:
		self._selector()
		self._service()
		self._rating()

	def _disc(self, name: str, side: float, pockets: list[Pocket]) -> None:
		self.geometry.add(
			name,
			self.geometry.slabs.build(
				self.axis.flank(side),
				self.geometry.paths.circle((side * DISC.center_x, 0.0), DISC.radius, segments=DISC.segments),
				span=(DISC.back, DISC.face),
				bevel=(DISC.back_edge, DISC.edge),
				end_pockets=pockets,
			),
			Finish.MATTE_BLACK,
		)

	def _selector(self) -> None:
		paths = self.geometry.paths
		length, width = DISC.slot
		slot = paths.box((DISC.center_x, 0.0), (length, width), DISC.slot_corner)
		self._disc("gear-disc", 1.0, [Pocket(slot, depth=DISC.slot_depth, lip=DISC.slot_lip)])

		# The slider rests against the end marked 1.
		long, high = DISC.slider
		middle = DISC.center_x - (length - long) / 2 + DISC.slider_rest
		self.geometry.add(
			"gear-slider",
			self.geometry.sliders.build(
				self.axis.flank(1.0),
				center=(middle, 0.0),
				size=(long, high),
				span=(DISC.face - DISC.slot_depth, DISC.face + DISC.slider_height),
				corner=DISC.slider_corner,
				edge=DISC.slider_edge,
				grip=Grip(DISC.grip_lines, DISC.grip_pitch, DISC.grip_line, DISC.grip_depth),
			),
			Finish.OFF_WHITE_PLASTIC,
		)
		flank = self.axis.flank(1.0, DISC.face)
		for text, side in (("1", -1.0), ("2", 1.0)):
			anchor = flank.point(DISC.center_x + side * DISC.number_x, 0.0, 0.0)
			self.geometry.add(
				f"gear-{text}",
				self.geometry.lettering.flat(
					text, frame=Frame(anchor, flank.u, flank.v, flank.w), cap_height=DISC.number_height
				),
				Finish.LIGHT_PRINT,
			)

	def _service(self) -> None:
		self._disc("service-disc", -1.0, [])
		flank = self.axis.flank(-1.0)
		# A turning frame whose axis comes out of the middle of the disc.
		out = Frame(flank.point(-DISC.center_x, 0.0, 0.0), flank.w, flank.u, flank.v)
		inner, outer = DISC.ring
		top = DISC.face + DISC.ring_height
		base = DISC.face - DISC.sink
		paths = self.geometry.paths
		ring = paths.rounded(
			[(base, outer, 0), (top, outer, DISC.ring_edge), (top, inner, DISC.ring_edge), (base, inner, 0)],
			closed=False,
		)
		self.geometry.add("service-ring", self.geometry.lathes.build(out, ring), Finish.SATIN_ALUMINIUM)
		top = DISC.face + DISC.button_height
		button = paths.rounded(
			[(base, DISC.button_radius, 0), (top, DISC.button_radius, DISC.button_edge), (top, 0.0, 0)],
			closed=False,
		)
		self.geometry.add("service-button", self.geometry.lathes.build(out, button), Finish.MATTE_BLACK)

	def _rating(self) -> None:
		left = -(DISC.center_x + DISC.radius)
		for index, (text, drop) in enumerate(DISC.rating):
			self.geometry.add(
				f"rating-{index}",
				self.geometry.lettering.along(
					text,
					frame=self.axis.turned_bore,
					radius=BARREL.radius,
					axial=left,
					angle=-asin(drop / BARREL.radius),
					cap_height=DISC.rating_height,
					align="left",
				),
				Finish.DARK_PRINT,
			)
