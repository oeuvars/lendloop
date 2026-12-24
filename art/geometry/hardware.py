"""Small repeated parts: slotted screws and grip ribs."""

from __future__ import annotations

from math import asin, cos, pi, sin

from .lathe import Lathes
from .paths import Paths
from .slab import Slabs
from .surface import Surface
from .types import Frame


class Hardware:
	"""Composes screws and ribs from slabs and lathes."""

	def __init__(self, paths: Paths, slabs: Slabs, lathes: Lathes) -> None:
		self.paths = paths
		self.slabs = slabs
		self.lathes = lathes

	def screw(self, frame: Frame, *, radius: float, angle: float, sink: float = 0.04) -> Surface:
		"""A flat head screw whose slot is a real gap between two halves.

		The frame origin lies on the surface around the screw and w points out of
		it. The top of the head sits sink below that surface.
		"""
		half_slot = radius * 0.13
		start = asin(half_slot / radius)
		corners = [(radius * cos(start), radius * sin(start), 0.02)]
		steps = 24
		for step in range(1, steps):
			theta = start + (pi - 2 * start) * step / steps
			corners.append((radius * cos(theta), radius * sin(theta), None))
		corners.append((-radius * cos(start), radius * sin(start), 0.02))
		outline = self.paths.rounded(corners)

		surface = Surface()
		top = -sink
		for turn in (angle, angle + pi):
			half = Frame(
				origin=frame.origin,
				u=frame.u * cos(turn) + frame.v * sin(turn),
				v=frame.v * cos(turn) - frame.u * sin(turn),
				w=frame.w,
			)
			surface.merge(self.slabs.build(half, outline, span=(top - 0.14, top), bevel=(0.008, 0.018)))
		floor = Frame(origin=frame.origin, u=frame.w, v=frame.u, w=frame.v)
		surface.merge(
			self.lathes.build(
				floor,
				self.paths.rounded(
					[
						(top - 0.2, 0.0, 0),
						(top - 0.2, radius * 0.97, 0),
						(top - 0.09, radius * 0.97, 0),
						(top - 0.09, 0.0, 0),
					],
					closed=False,
				),
				segments=64,
			)
		)
		return surface

	def ribs(
		self,
		frame: Frame,
		*,
		count: int,
		pitch: float,
		width: float,
		length: float,
		height: float,
		crown: float | None = None,
	) -> Surface:
		"""Parallel rounded ridges running along the frame v axis, centred on the origin.

		crown is the edge radius of a ridge top and stays under 0.49 of its width.
		"""
		bevel = width * 0.4 if crown is None else crown
		surface = Surface()
		for index in range(count):
			offset = (index - (count - 1) / 2) * pitch
			outline = self.paths.box((offset, 0.0), (width, length), width * 0.49)
			surface.merge(self.slabs.build(frame, outline, span=(0.0, height), bevel=(0.005, bevel)))
		return surface
