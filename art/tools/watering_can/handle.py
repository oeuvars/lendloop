"""The black tube handle and the pads that hold its ends."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import RivetSpec
from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import HANDLE
from .shell import Shell


class Handle:
	"""One bent tube from the lid behind the opening to the lower back of the body."""

	def __init__(self, geometry: Geometry, fittings: Fittings, shell: Shell) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._shell = shell

	def build(self) -> None:
		corners = [(Vector((x, 0.0, z)), bend) for x, z, bend in HANDLE.corners]
		line = self.geometry.bends.line(corners, spacing=HANDLE.spacing)
		# The glossier black draws a line along the tube that stands it off a dark ground.
		self.geometry.add("handle-tube", self.geometry.sweeps.round(line, HANDLE.radius), Finish.TURNED_BLACK)
		x = HANDLE.corners[0][0]
		self._pad("handle-pad-top", self._shell.lid_under(x, 0.0), self._shell.lid_normal(x, 0.0))
		back = Vector((self._shell.half(HANDLE.low)[0], 0.0, HANDLE.low))
		self._pad("handle-pad-low", back, self._shell.normal(back))

	def _pad(self, name: str, seat: Vector, outward: Vector) -> None:
		"""A round black pad on the body with a button head on each side of the tube."""
		side = Vector((0.0, 1.0, 0.0))
		frame = Frame(seat, outward, side, outward.cross(side))
		profile = self.geometry.paths.rounded(
			[
				(-HANDLE.pad_height, 0.0, 0),
				(-HANDLE.pad_height, HANDLE.pad, 0),
				(HANDLE.pad_height, HANDLE.pad, HANDLE.pad_edge),
				(HANDLE.pad_height, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.MATTE_BLACK)
		for mark, sign in (("near", -1.0), ("far", 1.0)):
			at = seat + outward * HANDLE.pad_height + side * (sign * HANDLE.rivet_reach)
			self._fittings.rivet(RivetSpec(f"{name}-rivet-{mark}", tuple(at), tuple(outward), HANDLE.rivet))
