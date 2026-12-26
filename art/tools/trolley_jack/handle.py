"""The socket, the long handle and the orange release knob at its foot."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from fittings import Fittings
from fittings.types import GripSpec, KnobSpec
from geometry.types import Frame
from materials.types import Finish

from .constants import HANDLE, KNOB
from .frames import Frames
from .turning import Turning


class Handle:
	"""Turned parts on one line from the socket up to the grip."""

	def __init__(self, fittings: Fittings, frames: Frames, turning: Turning) -> None:
		self._fittings = fittings
		self._frames = frames
		self._turning = turning

	def build(self) -> None:
		rise = radians(HANDLE.rise_deg)
		axis = self._frames.along(HANDLE.pivot, Vector((cos(rise), 0.0, sin(rise))))
		self._turning.cylinder(
			"handle-socket",
			axis,
			span=HANDLE.socket,
			radius=HANDLE.socket_radius,
			edge=HANDLE.socket_edge,
			finish=Finish.MATTE_BLACK,
		)
		self._turning.cylinder(
			"handle-tube",
			axis,
			span=(HANDLE.socket[1] - HANDLE.sink, HANDLE.grip[0] + HANDLE.sink),
			radius=HANDLE.radius,
			edge=0.0,
			finish=Finish.SATIN_STEEL,
		)
		self._turning.cylinder(
			"handle-collar",
			axis,
			span=HANDLE.collar,
			radius=HANDLE.collar_radius,
			edge=HANDLE.collar_edge,
			finish=Finish.MATTE_BLACK,
		)
		self._grip(axis)
		self._knob(axis)

	def _grip(self, axis: Frame) -> None:
		start, end = HANDLE.grip
		self._fittings.grip(
			GripSpec(
				name="handle-grip",
				start=tuple(axis.point(start, 0.0, 0.0)),
				heading=tuple(axis.u),
				length=end - start,
				radius=HANDLE.grip_radius,
				grooves=HANDLE.grooves,
			)
		)

	def _knob(self, axis: Frame) -> None:
		start, end = KNOB.span
		length = end - start
		self._fittings.knob(
			KnobSpec(
				name="knob",
				start=tuple(axis.point(start, 0.0, 0.0)),
				heading=tuple(axis.u),
				corners=(
					(0.0, 0.0, 0),
					(0.0, KNOB.radius, KNOB.edge),
					(length, KNOB.radius, KNOB.edge),
					(length, 0.0, 0),
				),
				round_radius=HANDLE.radius,
			)
		)
