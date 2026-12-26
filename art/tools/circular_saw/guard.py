"""The upper blade guard with its three screws, the size of the blade and the arrow of its turn."""

from __future__ import annotations

from math import cos, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
import numpy as np
from mathutils import Vector

from fittings import Fittings
from fittings.types import ScrewSpec
from geometry import Geometry
from geometry.constants import TESSELLATION
from geometry.types import Field, Frame, Plane, Sheet
from materials.types import Finish

from .constants import ARBOR, GUARD, MOULDING


class BladeGuard:
	"""A moulding of its own, a thin gap in front of the drum."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._fittings = Fittings(geometry)

	def build(self) -> None:
		self._shell()
		self._screws()
		self._print()

	def _shell(self) -> None:
		room = MOULDING.clearance
		near, far = GUARD.span
		bounds = (
			(ARBOR.x - GUARD.radius - room, near - room, GUARD.cut_z - room),
			(ARBOR.x + GUARD.radius + room, far + room, ARBOR.z + GUARD.radius + room),
		)
		surface = self.geometry.solids.mesh(self._field(), bounds, cell=GUARD.cell)
		self.geometry.add("guard", surface, Finish.OFF_WHITE_PLASTIC)

	def _field(self) -> Field:
		"""Half a drum with a step in its near face, less the room for the blade."""
		fields = self.geometry.fields
		near, far = GUARD.span
		panel = GUARD.radius - GUARD.step_inset

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			reach = np.hypot(x - ARBOR.x, z - ARBOR.z)
			# The face outside the step lies a step behind the one inside.
			face = near + GUARD.step - GUARD.step * fields.eased(
				reach, start=panel + GUARD.step_ramp / 2, end=panel - GUARD.step_ramp / 2
			)
			outer = fields.shared(reach - GUARD.radius, np.maximum(face - y, y - far), GUARD.edge)
			outer = fields.shared(outer, GUARD.cut_z - z, GUARD.cut_edge)
			room = fields.shared(
				reach - (GUARD.radius - GUARD.wall),
				np.maximum(near + GUARD.wall - y, y - (far - GUARD.wall)),
				GUARD.edge - GUARD.wall,
			)
			return fields.cut(outer, room, GUARD.rim_edge)

		return distance

	def _screws(self) -> None:
		for index, degrees in enumerate(GUARD.screw_angles_deg):
			angle = radians(degrees)
			seat = (
				ARBOR.x + GUARD.screw_reach * cos(angle),
				GUARD.span[0],
				ARBOR.z + GUARD.screw_reach * sin(angle),
			)
			self._fittings.screw(
				ScrewSpec(
					name=f"guard-screw-{index}",
					seat=seat,
					outward=(0.0, -1.0, 0.0),
					radius=GUARD.screw_radius,
					finish=Finish.TURNED_BLACK,
				)
			)

	def _print(self) -> None:
		# u reads rightward, v is up and w leaves the near face.
		face = Frame(
			Vector((ARBOR.x, GUARD.span[0], 0.0)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		label = Frame(face.point(0.0, GUARD.label_z, 0.0), face.u, face.v, face.w)
		self.geometry.add(
			"guard-size",
			self.geometry.lettering.flat(GUARD.label, frame=label, cap_height=GUARD.label_height),
			Finish.DARK_PRINT,
		)
		arrow = self.geometry.sheets.placed(self._arrow(), Plane(face), height=TESSELLATION.print_lift)
		self.geometry.add("guard-arrow", arrow, Finish.DARK_PRINT)

	def _arrow(self) -> Sheet:
		"""An arc about the axis with its head at the end toward which the blade turns."""
		first, last = (radians(degrees) for degrees in GUARD.arc_span_deg)
		length, width = GUARD.arrow
		radius, half = GUARD.arc_radius, GUARD.arc_width / 2

		def at(angle: float, reach: float) -> tuple[float, float]:
			return (reach * cos(angle), ARBOR.z + reach * sin(angle))

		points, faces = [], []
		for step in range(GUARD.arc_segments + 1):
			angle = first + (last - first) * step / GUARD.arc_segments
			points += [at(angle, radius - half), at(angle, radius + half)]
			if step:
				base = 2 * (step - 1)
				faces.append([base, base + 2, base + 3, base + 1])
		head = len(points)
		points += [at(last, radius - width / 2), at(last, radius + width / 2), at(last - length / radius, radius)]
		faces.append([head, head + 2, head + 1])
		return points, faces
