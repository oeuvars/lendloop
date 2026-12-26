"""The satin steel lifting arm."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Corner, Frame, Section
from materials.types import Finish

from .constants import ARM, SADDLE
from .frames import Frames
from .turning import Turning


class Arm:
	"""A tapered bar with crowned faces and a groove along each side, and the pin and stem of the saddle."""

	def __init__(self, geometry: Geometry, frames: Frames, turning: Turning) -> None:
		self.geometry = geometry
		self._frames = frames
		self._turning = turning

	def build(self) -> None:
		self._bar()
		self._pin()
		self._stem()

	def _bar(self) -> None:
		pivot, nose = (Vector((x, 0.0, z)) for x, z in (ARM.pivot, ARM.nose))
		axis = self._frames.along(ARM.pivot, nose - pivot)
		across = Vector((0.0, 1.0, 0.0))
		sections = [
			Section(Frame(axis.point(station, 0.0, 0.0), across, axis.v, axis.u), self.geometry.paths.rounded(corners))
			for station, corners in (
				(-ARM.tail, self._corners(*ARM.root_section)),
				((nose - pivot).length, self._corners(*ARM.nose_section)),
			)
		]
		self.geometry.add("arm", self.geometry.lofts.build(sections, bevel=ARM.edge), Finish.SATIN_STEEL)

	def _corners(self, width: float, depth: float) -> list[Corner]:
		"""The section, its u across the jack and v up the depth of the arm."""
		half, height = width / 2, depth / 2
		groove = depth * ARM.groove_share / 2
		floor = half - ARM.groove_depth
		crown = ARM.crown * width
		points = range(1 - ARM.crown_points, ARM.crown_points)
		under = [(half * step / ARM.crown_points, step / ARM.crown_points) for step in points]
		return [
			(-half, -height, ARM.corner),
			*[(x, -height - crown * (1 - share**2), None) for x, share in under],
			(half, -height, ARM.corner),
			(half, -groove, ARM.groove_corner),
			(floor, -groove, ARM.groove_corner),
			(floor, groove, ARM.groove_corner),
			(half, groove, ARM.groove_corner),
			(half, height, ARM.corner),
			*[(-x, height + crown * (1 - share**2), None) for x, share in under],
			(-half, height, ARM.corner),
			(-half, groove, ARM.groove_corner),
			(-floor, groove, ARM.groove_corner),
			(-floor, -groove, ARM.groove_corner),
			(-half, -groove, ARM.groove_corner),
		]

	def _pin(self) -> None:
		reach = ARM.nose_section[0] / 2 + ARM.pin_overhang
		self._turning.cylinder(
			"saddle-pin",
			self._frames.across(ARM.nose),
			span=(-reach, reach),
			radius=ARM.pin_radius,
			edge=ARM.pin_edge,
			finish=Finish.SATIN_STEEL,
		)

	def _stem(self) -> None:
		self._turning.cylinder(
			"saddle-stem",
			self._frames.upright(ARM.nose),
			span=(0.0, SADDLE.seat[1] - ARM.nose[1] + SADDLE.lip),
			radius=ARM.stem_radius,
			edge=SADDLE.lip,
			finish=Finish.SATIN_STEEL,
		)
