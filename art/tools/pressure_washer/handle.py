"""The bow of steel tube behind the body with its black sockets, its grip and the hook for the hose."""

from __future__ import annotations

from math import sqrt

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from fittings import Fittings
from fittings.types import GripSpec
from geometry import Geometry
from geometry.types import Field, Frame
from materials.types import Finish

from .constants import HANDLE


class Handle:
	"""The legs rise out of the back of the body and meet in the bar that the hand takes."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self, *, body: Field) -> None:
		self._bow()
		for name, side in (("socket-near", -1.0), ("socket-far", 1.0)):
			self._socket(name, side, body)
		self._grip()
		self._hook()

	def _leg(self, side: float) -> list[Vector]:
		"""Root, knee and shoulder of one leg."""
		y = side * HANDLE.half
		return [
			Vector((HANDLE.root[0], y, HANDLE.root[1])),
			Vector((HANDLE.knee[0], y, HANDLE.knee[1])),
			Vector((HANDLE.shoulder[0], y, HANDLE.shoulder[1])),
		]

	def _bow(self) -> None:
		near, far = self._leg(-1.0), self._leg(1.0)
		knee, shoulder = HANDLE.knee[2], HANDLE.shoulder[2]
		corners = [
			(near[0], 0.0),
			(near[1], knee),
			(near[2], shoulder),
			(far[2], shoulder),
			(far[1], knee),
			(far[0], 0.0),
		]
		line = self.geometry.bends.line(corners, spacing=HANDLE.spacing)
		self.geometry.add("handle-tube", self.geometry.sweeps.round(line, HANDLE.radius), Finish.DRAWN_STEEL)

	def _socket(self, name: str, side: float, body: Field) -> None:
		"""A collar round a leg where it leaves the body."""
		root, knee, _ = self._leg(side)
		along = (knee - root).normalized()
		inside, outside = 0.0, (knee - root).length
		while outside - inside > HANDLE.spacing / 8:
			middle = (inside + outside) / 2
			point = root + along * middle
			if float(body(*(np.array(value) for value in point))) < 0:
				inside = middle
			else:
				outside = middle
		out, into = HANDLE.socket_span
		radius, edge = HANDLE.socket, HANDLE.socket_edge
		profile = self.geometry.paths.rounded(
			[(into, 0.0, 0), (into, radius, edge), (out, radius, edge), (out, 0.0, 0)], closed=False
		)
		across = Vector((0.0, 1.0, 0.0))
		frame = Frame(root + along * inside, along, across, along.cross(across))
		self.geometry.add(name, self.geometry.lathes.build(frame, profile), Finish.TURNED_BLACK)

	def _grip(self) -> None:
		x, _, z = self._leg(1.0)[2]
		self._fittings.grip(
			GripSpec(
				name="handle-grip",
				start=(x, -HANDLE.grip_half, z),
				heading=(0.0, 1.0, 0.0),
				length=2 * HANDLE.grip_half,
				radius=HANDLE.grip_radius,
				grooves=HANDLE.grip_grooves,
				free_end=False,
			)
		)

	def _hook(self) -> None:
		"""A crossbar between the legs and from its middle the hook that the bundle hangs in."""
		_, knee, shoulder = self._leg(1.0)
		share = (HANDLE.bar_height - knee.z) / (shoulder.z - knee.z)
		x = knee.x + (shoulder.x - knee.x) * share
		ends = [Vector((x, side * HANDLE.half, HANDLE.bar_height)) for side in (-1.0, 1.0)]
		bar = self.geometry.bends.line([(end, 0.0) for end in ends], spacing=HANDLE.spacing)
		self.geometry.add("hook-bar", self.geometry.sweeps.round(bar, HANDLE.bar_radius), Finish.TURNED_BLACK)
		radius, bend = HANDLE.hook_radius
		places = [(x, HANDLE.bar_height), *HANDLE.hook]
		corners = [(Vector((across, 0.0, up)), bend) for across, up in places]
		corners[0], corners[-1] = (corners[0][0], 0.0), (corners[-1][0], 0.0)
		hook = self.geometry.bends.line(corners, spacing=HANDLE.spacing / 4)
		length = hook[-1].reach

		def rounded(reach: float) -> float:
			share = min(max((length - reach) / HANDLE.hook_tip, 0.0), 1.0)
			return radius * max(sqrt(1.0 - (1.0 - share) ** 2), HANDLE.tip_share)

		self.geometry.add("hook", self.geometry.sweeps.round(hook, rounded), Finish.TURNED_BLACK)
