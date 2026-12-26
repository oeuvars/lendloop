"""The two ring rollers of the cutter and the plates that hold their axles."""

from __future__ import annotations

from geometry import Geometry
from geometry.types import Corner
from materials.types import Finish

from .constants import CUTTER
from .profiles import Profiles


class Cutter:
	"""Each roller is one turned part. A dark core fills the floor of its gaps."""

	def __init__(self, geometry: Geometry, profiles: Profiles) -> None:
		self.geometry = geometry
		self._profiles = profiles

	def build(self) -> None:
		for name, (y, z), rings in zip(("cutter-upper", "cutter-lower"), CUTTER.axles, CUTTER.rings):
			self._roller(name, y, z, rings)
		self._plates()

	def _roller(self, name: str, y: float, z: float, rings: int) -> None:
		length = (rings - 1) * CUTTER.pitch + CUTTER.width
		frame = self._profiles.axis((-length / 2, y, z), (1.0, 0.0, 0.0))
		chamfer = CUTTER.chamfer
		corners: list[Corner] = [(0.0, 0.0, 0)]
		for ring in range(rings):
			start = ring * CUTTER.pitch
			end = start + CUTTER.width
			corners += [
				(start, CUTTER.floor, 0),
				(start, CUTTER.radius - chamfer, CUTTER.edge),
				(start + chamfer, CUTTER.radius, CUTTER.edge),
				(end - chamfer, CUTTER.radius, CUTTER.edge),
				(end, CUTTER.radius - chamfer, CUTTER.edge),
				(end, CUTTER.floor, 0),
			]
		corners.append((length, 0.0, 0))
		self._profiles.turned(name, frame, corners, Finish.SATIN_ALUMINIUM, segments=CUTTER.segments)
		core = CUTTER.floor + CUTTER.core_proud
		self._profiles.turned(
			f"{name}-core",
			frame,
			[(CUTTER.width / 2, core, 0), (length - CUTTER.width / 2, core, 0)],
			Finish.MATTE_BLACK,
			segments=CUTTER.segments,
		)
		reach = CUTTER.plate[0] + CUTTER.plate_edge
		self._profiles.rod(
			f"{name}-axle", (-reach, y, z), (reach, y, z), CUTTER.axle, CUTTER.plate_edge, Finish.SATIN_STEEL
		)

	def _plates(self) -> None:
		for name, side in (("cutter-plate-near", -1.0), ("cutter-plate-far", 1.0)):
			plate = self._profiles.extruded(CUTTER.plate_outline, span=CUTTER.plate, bevel=CUTTER.plate_edge, side=side)
			self.geometry.add(name, plate, Finish.SATIN_STEEL)
