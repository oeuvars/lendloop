"""The orange spring clip that holds the stem to the rim."""

from __future__ import annotations

from math import cos, pi, sin

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, Grip, PathPoint
from materials.types import Finish

from .axis import Axis
from .constants import CLIP, PROBE


class Clip:
	"""A bent strip over the rim, a pad with grip lines where it flares off the wall and a boss round the stem."""

	def __init__(self, geometry: Geometry, axis: Axis) -> None:
		self.geometry = geometry
		self._axis = axis
		angle = PROBE.angle
		#: The upright plane through the axis at the clip: u away from the axis, v up and w round the pan.
		self._plane = Frame(axis.point(angle, 0.0, 0.0), axis.radial(angle), axis.up, axis.around(angle))

	def build(self) -> None:
		self._strip()
		self._pad()
		self._boss()

	def _strip(self) -> None:
		surface = self.geometry.slabs.build(
			self._plane, self._outline(), span=(-CLIP.width / 2, CLIP.width / 2), bevel=CLIP.edge
		)
		self._add("clip-strip", surface)

	def _pad(self) -> None:
		bend, end = CLIP.strip[-2], CLIP.strip[-1]
		length = ((end[0] - bend[0]) ** 2 + (end[1] - bend[1]) ** 2) ** 0.5
		out, up = (end[0] - bend[0]) / length, (end[1] - bend[1]) / length
		frame = Frame(
			self._plane.point(bend[0], bend[1], 0.0),
			self._plane.w,
			# Up along the pad and square out of it, away from the wall.
			self._plane.direction(-out, -up, 0.0),
			self._plane.direction(-up, out, 0.0),
		)
		lower, upper = CLIP.pad_corners
		surface = self.geometry.sliders.build(
			frame,
			center=(0.0, -CLIP.pad_at),
			size=CLIP.pad,
			span=(-CLIP.pad_thickness / 2, CLIP.pad_thickness / 2),
			corner=(lower, lower, upper, upper),
			edge=CLIP.edge,
			grip=Grip(CLIP.lines, CLIP.line_pitch, CLIP.line, CLIP.line_depth),
		)
		self._add("clip-pad", surface)

	def _boss(self) -> None:
		tip_height, tip_radius = PROBE.tip
		elbow_height, elbow_radius = PROBE.elbow
		share = (CLIP.boss_height - tip_height) / (elbow_height - tip_height)
		radius = tip_radius + (elbow_radius - tip_radius) * share
		way = self._plane.direction(elbow_radius - tip_radius, elbow_height - tip_height, 0.0)
		frame = Frame(
			self._plane.point(radius, CLIP.boss_height, 0.0), way, self._plane.w, way.cross(self._plane.w)
		)
		low, high = CLIP.boss_span
		profile = self.geometry.paths.rounded(
			[
				(low, 0.0, 0),
				(low, CLIP.boss_radius, CLIP.boss_edge),
				(high, CLIP.boss_radius, CLIP.boss_edge),
				(high, 0.0, 0),
			],
			closed=False,
		)
		self._add("clip-boss", self.geometry.lathes.build(frame, profile))

	def _outline(self) -> list[PathPoint]:
		"""The side of the strip: its middle line, set off to both sides and rounded over at both ends."""
		middle = self.geometry.paths.rounded(list(CLIP.strip), closed=False)
		half = CLIP.thickness / 2
		one = [PathPoint(x + nx * half, y + ny * half, nx, ny) for x, y, nx, ny in middle]
		other = [PathPoint(x - nx * half, y - ny * half, -nx, -ny) for x, y, nx, ny in reversed(middle)]
		return one + self._cap(middle[-1]) + other + self._cap(middle[0], turned=True)

	def _cap(self, end: PathPoint, *, turned: bool = False) -> list[PathPoint]:
		"""Half a circle round an end of the middle line, from one side to the other."""
		half = CLIP.thickness / 2
		nx, ny = (-end.nx, -end.ny) if turned else (end.nx, end.ny)
		points = []
		for step in range(1, 8):
			angle = pi * step / 8
			# The middle line runs along (ny, -nx) from here on, away from the strip.
			way = (nx * cos(angle) + ny * sin(angle), ny * cos(angle) - nx * sin(angle))
			points.append(PathPoint(end.x + way[0] * half, end.y + way[1] * half, *way))
		return points

	def _add(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.ORANGE_PLASTIC)
		# Or it leaves a pink stain in the steel beside it.
		part.visible_glossy = False
