"""The front handle: a black bow of round tube with a channel in its crown, and its two feet."""

from __future__ import annotations

from math import atan2, cos, degrees, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.surface import Surface
from geometry.types import Frame, Station
from materials.types import Finish

from .constants import BAR, BOW, MOTOR
from .types import BowSection


class Bow:
	"""Sweeps the tube in three lengths, the middle one with the channel for the safety bar."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry

	def build(self) -> None:
		stations = self._line()
		held = self._held(stations)
		first, last = held[0], held[-1]
		near = self.geometry.sweeps.round(stations[: first + 1], BOW.radius)
		far = self.geometry.sweeps.round(stations[last:], BOW.radius)
		# The caps that would close the channel go: a sweep's last two faces are its start and its end cap.
		del near.faces[-1], far.faces[-2]
		sections = [self._section(station) for station in stations[first : last + 1]]
		back, recess = self._channel(sections)
		for name, surface in (("bow-near", near), ("bow-channel", back), ("bow-far", far)):
			self._add(name, surface)
		# Low in shine, or the end walls of the channel flash beside the ends of the bar.
		self.geometry.add("bow-recess", recess, Finish.ENAMEL_BLACK).visible_glossy = False
		self._feet()

	def seat(self) -> list[BowSection]:
		"""The sections of the stretch that the safety bar lies in."""
		stations = self._line()
		return [self._section(stations[index]) for index in self._held(stations)]

	def _add(self, name: str, surface: Surface) -> None:
		part = self.geometry.add(name, surface, Finish.TURNED_BLACK)
		# Mirrored in the blade it would be a dark patch.
		part.visible_glossy = False

	def _line(self) -> list[Station]:
		near = [Vector((BOW.x, y, z)) for y, z in BOW.half_line]
		far = [Vector((BOW.x, -y, z)) for y, z in reversed(BOW.half_line[:-1])]
		outward = Vector((0.0, -1.0, 0.0))
		return self.geometry.sweeps.line([*near, *far], headings=(outward, outward), spacing=BOW.spacing)

	def _held(self, stations: list[Station]) -> list[int]:
		"""Which stations lie within the angle of the safety bar."""
		reach = BAR.span_deg / 2
		return [
			index
			for index, station in enumerate(stations)
			if station.point.z > BOW.middle_z
			and degrees(atan2(abs(station.point.y), station.point.z - BOW.middle_z)) <= reach
		]

	def _section(self, station: Station) -> BowSection:
		radial = Vector((0.0, station.point.y, station.point.z - BOW.middle_z))
		outward = (radial - station.heading * radial.dot(station.heading)).normalized()
		return BowSection(station.point, station.heading, outward, station.heading.cross(outward), station.reach)

	def _channel(self, sections: list[BowSection]) -> tuple[Surface, Surface]:
		"""The back of the tube where its crown is cut away, and apart from it the floor and walls of the cut."""
		half = radians(BAR.channel_deg)
		turns = [-half + 2 * half * step / BAR.face_points for step in range(BAR.face_points + 1)]
		around = [half + (2 * pi - 2 * half) * step / BAR.back_points for step in range(BAR.back_points + 1)]
		back, recess = Surface(), Surface()

		def place(section: BowSection, radius: float, angle: float) -> Vector:
			return section.point + section.outward * (radius * cos(angle)) + section.across * (radius * sin(angle))

		def out(section: BowSection, angle: float) -> Vector:
			return section.outward * cos(angle) + section.across * sin(angle)

		def strip(surface: Surface, radius: float, angles: list[float], sign: float) -> None:
			rings = [
				[surface.vertex(place(s, radius, angle), out(s, angle) * sign) for angle in angles] for s in sections
			]
			for first, second in zip(rings, rings[1:]):
				surface.bridge(first, second, closed=False)

		strip(back, BOW.radius, around, 1.0)
		strip(recess, BAR.floor, turns, 1.0)
		for angle in (-half, half):
			# The two side walls, which face each other.
			rings = [
				[
					recess.vertex(place(s, radius, angle), out(s, angle + pi / 2) * (1.0 if angle < 0 else -1.0))
					for radius in (BAR.floor, BOW.radius)
				]
				for s in sections
			]
			for first, second in zip(rings, rings[1:]):
				recess.bridge(first, second, closed=False)
		for section, facing in ((sections[0], sections[0].heading), (sections[-1], -sections[-1].heading)):
			# The end walls, each from the floor out to the skin.
			low, high = (
				[recess.vertex(place(section, radius, angle), facing) for angle in turns]
				for radius in (BAR.floor, BOW.radius)
			)
			recess.bridge(low, high, closed=False)
		return back, recess

	def _feet(self) -> None:
		for name, side in (("bow-foot-near", -1.0), ("bow-foot-far", 1.0)):
			outward = Vector((0.0, side, 0.0))
			# The flank stands narrower here than at the rear.
			seat = Vector((BOW.x, side * MOTOR.half, BOW.foot_z))
			frame = Frame(seat, outward, Vector((0.0, 0.0, 1.0)), outward.cross(Vector((0.0, 0.0, 1.0))))
			profile = self.geometry.paths.rounded(list(BOW.foot), closed=False)
			self._add(name, self.geometry.lathes.build(frame, profile))
