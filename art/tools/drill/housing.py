"""Motor housing."""

from __future__ import annotations

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Pocket
from materials.types import Falloff, Finish

from .constants import BODY, LIGHTING


class Housing:
	"""Chassis, aluminium shell, end caps and their screws and vents."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		# Extrudes a side silhouette (x, z) across the thickness.
		self._side = Frame(Vector((0, 0, 0)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0)))
		# Extrudes an end silhouette (y, z) along the bore.
		self._end = Frame(Vector((0, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))

	def build(self, *, recesses: list[Pocket]) -> None:
		"""recesses are cut into the camera side of the shell for the controls."""
		self._shell(recesses)
		self._chassis()
		self._core()
		self._bulkhead()
		self._end_cap()
		self._screws(BODY.shell_screws, BODY.shell_half_depth, falloff=LIGHTING.shell)
		self._screws(BODY.chassis_screws, BODY.chassis_half_depth)
		self._port()
		self._markings()
		self._data_block()

	def _shell(self, recesses: list[Pocket]) -> None:
		paths = self.geometry.paths
		seats = self._seats(BODY.shell_screws)
		slot_centers = [(3.4, 0.35 + 0.34 * index) for index in range(5)]
		slots = [Pocket(paths.box(center, (2.0, 0.11), 0.055), depth=0.3, lip=0.025) for center in slot_centers]
		half = BODY.shell_half_depth
		self.geometry.add(
			"shell",
			self.geometry.slabs.build(
				self._side,
				paths.rounded(list(BODY.shell_outline)),
				span=(-half, half),
				bevel=BODY.shell_bevel,
				start_pockets=seats + slots + recesses,
				end_pockets=self._seats(BODY.shell_screws) + slots,
			),
			Finish.BRUSHED_ALUMINIUM,
			falloff=LIGHTING.shell,
		)
		for index, center in enumerate(slot_centers):
			for side in (-1.0, 1.0):
				floor = side * (half - 0.3)
				self.geometry.add(
					f"shell-vent-{index}",
					self.geometry.slabs.build(
						self._side,
						paths.box(center, (1.95, 0.075), 0.037),
						span=(floor - 0.02, floor + 0.04) if side < 0 else (floor - 0.04, floor + 0.02),
						bevel=0.012,
					),
					Finish.BLACK_POLYMER,
				)

	def _chassis(self) -> None:
		paths = self.geometry.paths
		half = BODY.chassis_half_depth
		slots = [
			Pocket(paths.box((12.9, -3.55 + 0.33 * index), (2.2, 0.13), 0.065), depth=0.4, lip=0.028)
			for index in range(3)
		]
		port = Pocket(paths.circle((5.6, -3.2), 0.5), depth=0.36, lip=0.035)
		self.geometry.add(
			"chassis",
			self.geometry.slabs.build(
				self._side,
				paths.rounded(list(BODY.chassis_outline)),
				span=(-half, half),
				bevel=BODY.chassis_bevel,
				start_pockets=[*slots, *self._seats(BODY.chassis_screws), port],
				end_pockets=[*slots, *self._seats(BODY.chassis_screws)],
			),
			Finish.BLACK_POLYMER,
		)

	def _core(self) -> None:
		self.geometry.add(
			"core",
			self.geometry.slabs.build(
				self._side, self.geometry.paths.rounded(list(BODY.core_outline)), span=(-2.9, 2.9), bevel=0.1
			),
			Finish.BLACK_POLYMER,
		)

	def _bulkhead(self) -> None:
		self.geometry.add(
			"bulkhead",
			self.geometry.slabs.build(
				self._end,
				self.geometry.paths.rounded(list(BODY.bulkhead_outline)),
				span=(0.0, 0.5),
				bevel=(0.22, 0.05),
			),
			Finish.BLACK_POLYMER,
		)

	def _end_cap(self) -> None:
		paths = self.geometry.paths
		vents = [
			Pocket(paths.box((0.0, -1.5 + 0.34 * index), (3.9, 0.13), 0.065), depth=0.45, lip=0.028)
			for index in range(10)
		]
		self.geometry.add(
			"end-cap",
			self.geometry.slabs.build(
				self._end,
				paths.rounded(list(BODY.cap_outline)),
				span=(13.34, 15.0),
				bevel=(0.08, 0.32),
				end_pockets=vents,
			),
			Finish.BLACK_POLYMER,
		)

	def _seats(self, screws: tuple) -> list[Pocket]:
		return [
			Pocket(self.geometry.paths.circle((x, z), BODY.screw_radius + 0.05), depth=0.22, lip=0.05)
			for x, z, _ in screws
		]

	def _screws(self, screws: tuple, half_depth: float, *, falloff: Falloff | None = None) -> None:
		for index, (x, z, angle) in enumerate(screws):
			for side in (-1.0, 1.0):
				face = Frame(
					Vector((x, side * half_depth, z)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, side, 0))
				)
				self.geometry.add(
					f"screw-{index}",
					self.geometry.hardware.screw(face, radius=BODY.screw_radius, angle=angle, sink=0.05),
					Finish.SATIN_METAL,
					falloff=falloff,
				)

	def _port(self) -> None:
		"""A recessed round socket: polished rim ring around a dark pin."""
		axis = Frame(
			Vector((5.6, -BODY.chassis_half_depth, -3.2)),
			Vector((0, -1, 0)),
			Vector((1, 0, 0)),
			Vector((0, 0, 1)),
		)
		paths = self.geometry.paths
		lathes = self.geometry.lathes
		rim = paths.rounded(
			[(-0.38, 0.27, 0.02), (-0.04, 0.27, 0.02), (-0.04, 0.43, 0.05), (-0.38, 0.43, 0.02)]
		)
		self.geometry.add("port-ring", lathes.build(axis, rim, closed=True, segments=96), Finish.POLISHED_STEEL)
		pin = paths.rounded(
			[(-0.38, 0.0, 0), (-0.38, 0.14, 0), (-0.08, 0.14, 0.05), (-0.08, 0.0, 0)], closed=False
		)
		self.geometry.add("port-pin", lathes.build(axis, pin, segments=64), Finish.SATIN_BLACK_METAL)

	def _markings(self) -> None:
		half = BODY.chassis_half_depth
		for name, text, x, z, cap, align in (
			("type-plate", "TYPE 4182", 2.0, -3.2, 0.23, "left"),
			("port-label", "SERVICE", 4.9, -3.2, 0.17, "right"),
			("direction-label", "F / R", 6.75, -3.2, 0.2, "center"),
		):
			self._print(name, text, Vector((x, -half, z)), cap, align, Finish.WHITE_PRINT)
		self._print(
			"voltage-mark",
			"18 V",
			Vector((2.4, -BODY.shell_half_depth, -0.45)),
			0.28,
			"left",
			Finish.BLACK_PRINT,
		)

	def _print(self, name: str, text: str, anchor: Vector, cap: float, align: str, finish: Finish) -> None:
		"""Text on the camera side."""
		face = Frame(anchor, Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)))
		self.geometry.add(
			name, self.geometry.lettering.flat(text, frame=face, cap_height=cap, align=align), finish
		)

	def _data_block(self) -> None:
		"""Rating plate printed on the far flank, which the turn brings into view."""
		lettering = self.geometry.lettering

		def far(z: float, x: float = 10.9) -> Frame:
			# Seen from +Y, so text reads toward -X.
			return Frame(
				Vector((x, BODY.shell_half_depth, z)),
				Vector((-1, 0, 0)),
				Vector((0, 0, 1)),
				Vector((0, 1, 0)),
			)

		for index, (text, z, cap) in enumerate(
			(
				("CORDLESS DRILL DRIVER", 2.05, 0.27),
				("TYPE 4182      18 V DC", 1.3, 0.19),
				("n0  0-450 / 0-1600 /min", 0.88, 0.19),
				("TORQUE MAX. 55 Nm", 0.46, 0.19),
				("CHUCK 1.5-13 mm", 0.04, 0.19),
				("MASS 1.6 kg", -0.38, 0.19),
			)
		):
			self.geometry.add(
				f"data-{index}",
				lettering.flat(text, frame=far(z), cap_height=cap, align="left"),
				Finish.BLACK_PRINT,
			)
		self.geometry.add(
			"data-rule",
			lettering.bar(frame=far(1.66, x=8.8), width=4.2, height=0.022),
			Finish.BLACK_PRINT,
		)
