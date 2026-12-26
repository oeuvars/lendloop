"""The four wheels, the front axle and the forks of the rear castors."""

from __future__ import annotations

from dataclasses import replace

from fittings import Fittings
from fittings.types import RivetSpec, WheelSpec
from geometry import Geometry
from materials.types import Finish

from .constants import AXLE, CASTOR, FRONT_WHEEL, PLATES, REAR_WHEEL, SIDES
from .frames import Frames
from .turning import Turning


class RunningGear:
	"""Two wheels on one axle in front and a castor on each side at the back, all on one floor."""

	def __init__(self, geometry: Geometry, fittings: Fittings, frames: Frames, turning: Turning) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._frames = frames
		self._turning = turning

	def build(self) -> None:
		self._axle()
		for side, sign in SIDES.items():
			self._wheel(FRONT_WHEEL, side, sign)
			self._washer(f"front-washer-{side}", sign)
			self._wheel(REAR_WHEEL, side, sign)
			self._fork(side, sign)

	def _wheel(self, spec: WheelSpec, side: str, sign: float) -> None:
		x, y, z = spec.middle
		self._fittings.wheel(
			replace(spec, name=f"{spec.name}-{side}", middle=(x, sign * abs(y), z), axle=(0.0, sign, 0.0))
		)

	def _axle(self) -> None:
		x, y, z = FRONT_WHEEL.middle
		self._turning.cylinder(
			"front-axle",
			self._frames.across((x, z)),
			span=(-abs(y), abs(y)),
			radius=AXLE.radius,
			edge=0.0,
			finish=Finish.SATIN_STEEL,
		)

	def _washer(self, name: str, sign: float) -> None:
		x, _, z = FRONT_WHEEL.middle
		face = PLATES.offset + PLATES.thickness / 2
		self._turning.cylinder(
			name,
			self._frames.across((x, z), sign=sign),
			span=(face - AXLE.washer_edge, face + AXLE.washer),
			radius=AXLE.washer_radius,
			edge=AXLE.washer_edge,
			finish=Finish.SATIN_STEEL,
		)

	def _fork(self, side: str, sign: float) -> None:
		"""A cheek on each side of the wheel, the inner one against the plate, and a bridge over the tyre."""
		x, y, z = REAR_WHEEL.middle
		inner = PLATES.offset + PLATES.thickness / 2
		outer = abs(y) + REAR_WHEEL.width / 2 + CASTOR.room
		outline = self.geometry.paths.rounded(
			[
				(x - CASTOR.foot_reach, CASTOR.foot, CASTOR.foot_corner),
				(x + CASTOR.foot_reach, CASTOR.foot, CASTOR.foot_corner),
				(x + CASTOR.head_reach, CASTOR.top, CASTOR.head_corner),
				(x - CASTOR.head_reach, CASTOR.top, CASTOR.head_corner),
			]
		)
		for cheek, start in (("inner", inner), ("outer", outer)):
			span = sorted((sign * start, sign * (start + CASTOR.cheek)))
			surface = self.geometry.slabs.build(
				self._frames.side(0.0), outline, span=(span[0], span[1]), bevel=CASTOR.edge
			)
			self.geometry.add(f"castor-{cheek}-{side}", surface, Finish.SATIN_STEEL)
		# Each end of the bridge stops in the middle of a cheek.
		self._bridge(f"castor-bridge-{side}", sign, (inner + CASTOR.cheek / 2, outer + CASTOR.cheek / 2))
		self._pin(f"castor-pin-{side}", sign, (x, z), outer + CASTOR.cheek)

	def _bridge(self, name: str, sign: float, reach: tuple[float, float]) -> None:
		x = REAR_WHEEL.middle[0]
		top = CASTOR.top - CASTOR.step
		outline = self.geometry.paths.box(
			(x, (top + CASTOR.bridge) / 2),
			(CASTOR.head_reach * 2 - CASTOR.head_corner, top - CASTOR.bridge),
			CASTOR.head_corner / 2,
		)
		span = sorted((sign * reach[0], sign * reach[1]))
		surface = self.geometry.slabs.build(
			self._frames.side(0.0), outline, span=(span[0], span[1]), bevel=CASTOR.edge
		)
		self.geometry.add(name, surface, Finish.SATIN_STEEL)

	def _pin(self, name: str, sign: float, at: tuple[float, float], face: float) -> None:
		x, z = at
		self._fittings.rivet(RivetSpec(name, (x, sign * face, z), (0.0, sign, 0.0), CASTOR.pin_radius))
