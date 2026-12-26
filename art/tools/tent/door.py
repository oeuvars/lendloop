"""What goes with the door: the zip on its line, the puller and the door cloth rolled up beside it."""

from __future__ import annotations

from math import cos, pi, radians, sin

import bpy  # noqa: F401  (must load before mathutils)
from mathutils import Vector

from geometry import Geometry
from geometry.types import Frame, Station
from materials.types import Finish

from .arch import DoorArch
from .constants import DOOR, ROLL, ZIP


class Door:
	"""The zip covers the cut edge. The roll stands left of the arch and two toggles hold it."""

	def __init__(self, geometry: Geometry, arch: DoorArch) -> None:
		self.geometry = geometry
		self._arch = arch

	def build(self) -> None:
		self._zip()
		self._puller()
		line = self._roll_line()
		path = self.geometry.bends.through(line)
		self._roll(path)
		self._roll_edge(path)
		for index, share in enumerate(ROLL.toggles):
			self._toggle(f"door-toggle-{index}", line, self._banded(share, path))

	def _zip(self) -> None:
		points = [
			self._arch.on_cloth(*self._arch.at(step / DOOR.columns), lift=ZIP.lift) for step in range(DOOR.columns + 1)
		]
		zip_track = self.geometry.sweeps.round(self.geometry.bends.through(points), ZIP.radius)
		self.geometry.add("door-zip", zip_track, Finish.MATTE_BLACK)

	def _puller(self) -> None:
		"""The black body of the slider on the zip and the flat steel tag that hangs from it into the doorway."""
		x, z = self._arch.at(ZIP.puller_share)
		ahead, rise = self._arch.at(ZIP.puller_share + ROLL.probe)
		middle = self._arch.on_cloth(x, z, lift=ZIP.lift)
		out = (self._arch.on_cloth(x, z, lift=1.0) - self._arch.on_cloth(x, z, lift=0.0)).normalized()
		run = (self._arch.on_cloth(ahead, rise, lift=ZIP.lift) - middle).normalized()
		body = self.geometry.paths.box((0.0, 0.0), ZIP.slider, ZIP.slider_corner)
		frame = Frame(middle, run, out.cross(run), out)
		slider = self.geometry.slabs.build(frame, body, span=(0.0, ZIP.slider_height), bevel=ZIP.slider_edge)
		self.geometry.add("door-slider", slider, Finish.MATTE_BLACK)
		# The tag hangs by gravity from below the middle of the slider, so that both are seen.
		width, length = ZIP.tag
		hang = Frame(
			middle + out * ZIP.slider_height - Vector((0.0, 0.0, ZIP.tag_drop)),
			Vector((1.0, 0.0, 0.0)),
			Vector((0.0, 0.0, 1.0)),
			Vector((0.0, -1.0, 0.0)),
		)
		outline = self.geometry.paths.box((0.0, (width - length) / 2), ZIP.tag, width * ZIP.tag_round)
		half = ZIP.tag_thickness / 2
		tag = self.geometry.slabs.build(hang, outline, span=(-half, half), bevel=ZIP.tag_edge)
		self.geometry.add("door-puller", tag, Finish.SATIN_STEEL)

	def _roll_line(self) -> list[Vector]:
		"""The middle of the roll, up the left leg of the arch and clear of the zip."""
		low, high = ROLL.span
		points = []
		for step in range(ROLL.stations + 1):
			share = low + (high - low) * step / ROLL.stations
			x, z = self._arch.at(share)
			ahead, rise = self._arch.at(share + ROLL.probe)
			run, climb = ahead - x, rise - z
			size = (run * run + climb * climb) ** 0.5
			# Square to the arch and outward from the opening.
			beside = (x - climb / size * ROLL.beside, z + run / size * ROLL.beside)
			points.append(self._arch.on_cloth(*beside, lift=ROLL.radius * ROLL.sunk))
		return points

	def _roll(self, path: list[Station]) -> None:
		roll = self.geometry.sweeps.round(path, lambda reach: self._thickness(reach, path))
		self.geometry.add("door-roll", roll, Finish.COATED_FABRIC)

	def _thickness(self, reach: float, path: list[Station]) -> float:
		"""The radius of the roll: cinched in by each band, swelling between them and cut off at the ends."""
		length = path[-1].reach
		near = min(max(min(reach, length - reach) / ROLL.end, 0.0), 1.0)
		cut = ROLL.end_share + (1.0 - ROLL.end_share) * (near * (2.0 - near)) ** 0.5
		apart = min(abs(reach - path[self._banded(share, path)].reach) for share in ROLL.toggles)
		pull = (1.0 + cos(pi * min(apart / ROLL.swell, 1.0))) / 2
		return ROLL.radius * cut * (1.0 - (1.0 - ROLL.cinch) * pull)

	def _banded(self, share: float, path: list[Station]) -> int:
		"""The station of the roll at which a band sits."""
		return round(share * (len(path) - 1))

	def _around(self, line: list[Vector], index: int) -> tuple[Vector, Vector, Vector]:
		"""The direction of the roll at a station and the two directions square to it, the first toward the front."""
		heading = (line[min(index + 1, len(line) - 1)] - line[max(index - 1, 0)]).normalized()
		out = Vector((0.0, -1.0, 0.0))
		out = (out - heading * out.dot(heading)).normalized()
		return heading, out, heading.cross(out)

	def _roll_edge(self, path: list[Station]) -> None:
		low, high = (radians(turn) for turn in ROLL.edge_turn)
		line = [station.point for station in path]
		points = []
		for index in range(2, len(line) - 2):
			_, out, side = self._around(line, index)
			turn = low + (high - low) * index / (len(line) - 1)
			reach = self._thickness(path[index].reach, path)
			points.append(line[index] + (out * cos(turn) + side * sin(turn)) * reach)
		welt = self.geometry.sweeps.round(self.geometry.bends.through(points), ROLL.edge)
		self.geometry.add("door-roll-edge", welt, Finish.COATED_FABRIC)

	def _toggle(self, name: str, line: list[Vector], index: int) -> None:
		"""A black band round the roll and the toggle that closes it."""
		heading, out, side = self._around(line, index)
		ring = [
			line[index] + (out * cos(turn) + side * sin(turn)) * (ROLL.radius * ROLL.cinch + ROLL.band_stand)
			for turn in (2 * pi * step / ROLL.segments for step in range(ROLL.segments))
		]
		band = self.geometry.sweeps.round(self.geometry.bends.through(ring, closed=True), ROLL.band)
		self.geometry.add(f"{name}-band", band, Finish.MATTE_BLACK)
		middle = line[index] + out * (ROLL.radius * ROLL.cinch + ROLL.pin_stand)
		pin = Frame(middle, side, heading, side.cross(heading))
		half = ROLL.pin_length / 2
		profile = self.geometry.paths.rounded(
			[
				(-half, 0.0, 0),
				(-half, ROLL.pin_radius, ROLL.pin_edge),
				(half, ROLL.pin_radius, ROLL.pin_edge),
				(half, 0.0, 0),
			],
			closed=False,
		)
		self.geometry.add(f"{name}-pin", self.geometry.lathes.build(pin, profile), Finish.MATTE_BLACK)
