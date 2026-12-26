"""The ignition pin beside the burner."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame
from materials.types import Finish

from .constants import BODY, IGNITER, PAN


class Igniter:
	"""A nut on the floor of the pan, a ceramic sleeve and a wire that bends toward the burner."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		angle = radians(IGNITER.angle_deg)
		away = Vector((cos(angle), sin(angle), 0.0))
		floor = BODY.top + PAN.floor_at(IGNITER.reach)
		foot = Vector((PAN.center_x, 0.0, floor)) + away * IGNITER.reach
		upright = Vector((0.0, 0.0, 1.0))
		frame = Frame(foot, upright, Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0)))
		height = BODY.top + IGNITER.sleeve_top - floor
		for name, radius, top, finish in (
			("igniter-nut", IGNITER.nut_radius, IGNITER.nut_height, Finish.SATIN_STEEL),
			("igniter-sleeve", IGNITER.sleeve_radius, height, Finish.OFF_WHITE_PLASTIC),
		):
			profile = self.geometry.paths.rounded(
				[(-IGNITER.edge, radius, 0), (top, radius, IGNITER.edge), (top, 0.0, 0)], closed=False
			)
			self.geometry.add(name, self.geometry.lathes.build(frame, profile), finish)

		corner = Vector((foot.x, foot.y, BODY.top + IGNITER.wire_top))
		stations = self.geometry.bends.line(
			[
				(Vector((foot.x, foot.y, floor + height - IGNITER.edge)), 0.0),
				(corner, IGNITER.wire_bend),
				(corner - away * IGNITER.wire_run, 0.0),
			],
			spacing=IGNITER.spacing,
		)
		self.geometry.add("igniter-wire", self.geometry.sweeps.round(stations, IGNITER.wire_radius), Finish.SATIN_STEEL)
