"""The brushed steel bowl with its rolled rim and the capacity etched on it."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.splines import Spline
from geometry.surface import Surface
from geometry.types import Frame, PathPoint
from materials.types import Finish

from .constants import BOWL, MARKS


class Bowl:
	"""One turned skin, outside and inside, and the bead that closes it."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self._belly = Spline(BOWL.belly, level=False)

	def build(self) -> None:
		upright = Frame(
			Vector((BOWL.x, 0.0, 0.0)), Vector((0.0, 0.0, 1.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
		)
		lathes = self.geometry.lathes
		self.geometry.add("bowl", lathes.build(upright, [*self._outer(), *self._inner()]), Finish.STAINLESS_STEEL)
		bead = self.geometry.paths.circle(
			(BOWL.bead_height, BOWL.bead_radius), BOWL.bead, segments=BOWL.bead_segments
		)
		self.geometry.add("bowl-rim", lathes.build(upright, [*bead, bead[0]]), Finish.STAINLESS_STEEL)
		self._marks()

	def _outer(self) -> list[PathPoint]:
		"""The profile from the middle of the foot up to the rim, as (height, radius)."""
		bottom, foot = BOWL.bottom, BOWL.foot_radius
		ease = BOWL.foot_round
		points = [PathPoint(bottom, 0.0, -1.0, 0.0), PathPoint(bottom, foot - ease, -1.0, 0.0)]
		for angle in self._quarter():
			height, radius = bottom + ease * (1 - cos(angle)), foot - ease + ease * sin(angle)
			points.append(PathPoint(height, radius, -cos(angle), sin(angle)))
		return points + [self._skin(height, inset=0.0, outward=1.0) for height in self._heights()]

	def _inner(self) -> list[PathPoint]:
		"""The profile from the rim down to the middle of the floor."""
		points = [self._skin(height, inset=BOWL.wall, outward=-1.0) for height in reversed(self._heights())]
		radius = points[-1].y
		ease = BOWL.floor_round
		points.append(PathPoint(BOWL.floor + ease, radius, 0.0, -1.0))
		for angle in self._quarter()[1:]:
			height, reach = BOWL.floor + ease * (1 - sin(angle)), radius - ease * (1 - cos(angle))
			points.append(PathPoint(height, reach, sin(angle), -cos(angle)))
		return points + [PathPoint(BOWL.floor, 0.0, 1.0, 0.0)]

	def _quarter(self) -> list[float]:
		"""The angles of a quarter turn, both ends included."""
		return [pi / 2 * step / BOWL.round_steps for step in range(BOWL.round_steps + 1)]

	def _heights(self) -> list[float]:
		low, high = BOWL.belly[0][0], BOWL.belly[-1][0]
		return [low + (high - low) * step / BOWL.steps for step in range(BOWL.steps + 1)]

	def _skin(self, height: float, *, inset: float, outward: float) -> PathPoint:
		"""A point of the belly, inset toward the axis, with the normal that looks out of or into the bowl."""
		radius = float(self._belly.at(height)[0])
		reach = BOWL.slope_probe
		slope = float(self._belly.at(height + reach)[0] - self._belly.at(height - reach)[0]) / (2 * reach)
		length = (1 + slope * slope) ** 0.5
		return PathPoint(height, radius - inset, -slope / length * outward, outward / length)

	def _marks(self) -> None:
		azimuth = radians(MARKS.azimuth_deg)
		toward = Vector((-sin(azimuth), -cos(azimuth), 0.0))
		rightward = Vector((cos(azimuth), -sin(azimuth), 0.0))
		# The axis runs down, which stands the letters upright.
		frame = Frame(Vector((BOWL.x, 0.0, 0.0)), Vector((0.0, 0.0, -1.0)), toward, rightward)
		lettering = self.geometry.lettering
		surface = Surface()
		top = MARKS.height + MARKS.cap_height / 2
		surface.merge(
			lettering.wrapped(
				MARKS.text,
				frame=frame,
				radius=float(self._belly.at(top)[0]),
				axial=-MARKS.height,
				angle=0.0,
				cap_height=MARKS.cap_height,
			)
		)
		for height, length in zip(MARKS.lines, MARKS.lengths):
			surface.merge(
				lettering.wrapped_bar(
					frame=frame,
					radius=float(self._belly.at(height + MARKS.width / 2)[0]),
					axial=-height,
					angle=0.0,
					around=length,
					along=MARKS.width,
				)
			)
		self.geometry.add("bowl-marks", surface, Finish.DARK_PRINT)
