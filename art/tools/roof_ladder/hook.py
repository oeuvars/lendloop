"""The ridge hook and the lever that clamps it."""

from __future__ import annotations

from math import cos, radians, sin, tan

from fittings import Fittings
from fittings.types import GripSpec
from geometry import Geometry
from geometry.types import Frame, Grip
from materials.types import Finish

from .constants import HOOK, LEVER, SIDES, STILE
from .slope import Slope


class Hook:
	"""Two bent arms out of the stiles, a steel cross bar, a rubber bar at the far end and an orange lever."""

	def __init__(self, geometry: Geometry, fittings: Fittings, slope: Slope) -> None:
		self.geometry = geometry
		self._fittings = fittings
		self._slope = slope

	def build(self) -> None:
		for side, sign in SIDES.items():
			self._arm(f"hook-arm-{side}", sign)
			self._collar(f"hook-collar-{side}", sign)
		self._cross()
		self._bar()
		self._lever()

	@property
	def _line(self) -> list[tuple[float, float, float]]:
		"""Corners of the line of an arm as (along, out of the roof, bend radius), seen from the side.

		The crest is equal bends of one radius whose ends meet, so it reads as one arc.
		"""
		lift, lift_bend = HOOK.lift
		heading = radians(HOOK.rise_deg)
		turn = radians(HOOK.crest_deg) / HOOK.crest_bends
		# What each bend of the crest takes of the line on both sides of its corner.
		reach = HOOK.crest_radius * tan(turn / 2)
		corners = [(HOOK.root, 0.0, 0.0), (lift, 0.0, lift_bend)]
		along, out = lift, 0.0
		step = lift_bend * tan(heading / 2) + HOOK.rise + reach
		for _ in range(HOOK.crest_bends):
			along, out = along + cos(heading) * step, out + sin(heading) * step
			corners.append((along, out, HOOK.crest_radius))
			heading -= turn
			step = 2 * reach + HOOK.joint
		end = reach + HOOK.leg
		corners.append((along + cos(heading) * end, out + sin(heading) * end, 0.0))
		return corners

	def _arm(self, name: str, sign: float) -> None:
		across = sign * STILE.middle
		corners = [(self._slope.point(along, across, out), bend) for along, out, bend in self._line]
		line = self.geometry.bends.line(corners, spacing=HOOK.spacing)
		self.geometry.add(name, self.geometry.sweeps.round(line, HOOK.radius), Finish.SATIN_STEEL)

	def _collar(self, name: str, sign: float) -> None:
		"""A short sleeve on an arm where it enters the rubber bar."""
		(along, out, _), (end_along, end_out, _) = self._line[-2:]
		up = self._slope.direction(along - end_along, out - end_out)
		length, sink = HOOK.collar
		start = HOOK.bar_radius - sink
		profile = self.geometry.paths.rounded(
			[
				(start, HOOK.radius, 0),
				(start, HOOK.collar_radius, HOOK.collar_edge),
				(start + length, HOOK.collar_radius, HOOK.collar_edge),
				(start + length, HOOK.radius, 0),
			],
			closed=False,
		)
		end = self._slope.point(end_along, sign * STILE.middle, end_out)
		axis = Frame(end, up, self._slope.across, up.cross(self._slope.across))
		self.geometry.add(name, self.geometry.lathes.build(axis, profile), Finish.SATIN_STEEL)

	def _cross(self) -> None:
		line = self.geometry.bends.line(
			[(self._slope.point(HOOK.cross_along, sign * STILE.middle, 0.0), 0.0) for sign in SIDES.values()],
			spacing=HOOK.spacing,
		)
		self.geometry.add("hook-cross", self.geometry.sweeps.round(line, HOOK.cross_radius), Finish.SATIN_STEEL)

	def _bar(self) -> None:
		reach = STILE.middle + HOOK.bar_reach
		along, out, _ = self._line[-1]
		self._fittings.grip(
			GripSpec(
				name="hook-bar",
				start=tuple(self._slope.point(along, -reach, out)),
				heading=tuple(self._slope.across),
				length=2 * reach,
				radius=HOOK.bar_radius,
				grooves=HOOK.bar_grooves,
				free_end=True,
			)
		)

	def _lever(self) -> None:
		"""A paddle that runs down the ladder from a boss on the cross bar, lifted a little for a thumb."""
		lift = radians(LEVER.lift_deg)
		run = self._slope.direction(-cos(lift), sin(lift))
		face = self._slope.direction(sin(lift), cos(lift))
		axis = self._slope.point(HOOK.cross_along, 0.0, 0.0)
		paddle = self.geometry.add(
			"lever",
			self.geometry.sliders.build(
				Frame(axis, run, self._slope.across, face),
				center=(LEVER.reach, 0.0),
				size=LEVER.size,
				span=LEVER.span,
				corner=LEVER.corner,
				edge=LEVER.edge,
				grip=Grip(LEVER.grip_lines, LEVER.grip_pitch, LEVER.grip_line, LEVER.grip_depth),
			),
			Finish.ORANGE_PLASTIC,
		)
		half = LEVER.size[1] / 2
		profile = self.geometry.paths.rounded(
			[
				(-half, 0.0, 0),
				(-half, LEVER.boss_radius, LEVER.boss_edge),
				(half, LEVER.boss_radius, LEVER.boss_edge),
				(half, 0.0, 0),
			],
			closed=False,
		)
		boss_axis = Frame(axis, self._slope.across, self._slope.along, self._slope.out)
		boss = self.geometry.add("lever-boss", self.geometry.lathes.build(boss_axis, profile), Finish.ORANGE_PLASTIC)
		# The satin metal round them would otherwise mirror the orange as a pink stain.
		paddle.visible_glossy = False
		boss.visible_glossy = False
