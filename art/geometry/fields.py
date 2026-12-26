"""Signed distances of outlines and the ways of putting them together."""

from __future__ import annotations

from math import atan2, hypot, tan

import numpy as np

from .constants import FIELD, OUTLINE
from .types import Arc, Corner, Distance, PlanarField, Run


class Fields:
	"""Fields take numpy arrays and give the signed distance, negative inside.

	Arrays broadcast against each other, so a field of two axes costs no more on a
	grid of three than on the plane.
	"""

	def outline(self, corners: list[Corner]) -> PlanarField:
		"""The exact distance to a closed outline of straight runs and circular arcs.

		It takes the corners that Paths.rounded takes, and clamps a fillet that does
		not fit in the same way. Every corner needs a radius above zero.
		"""
		if any(radius is None or radius <= 0 for _, _, radius in corners):
			raise ValueError("Every corner of a field outline needs a radius above zero")
		runs, arcs = self._primitives(corners)

		def distance(u: np.ndarray, v: np.ndarray) -> np.ndarray:
			u, v = np.broadcast_arrays(np.asarray(u, dtype=np.float64), np.asarray(v, dtype=np.float64))
			nearest = np.full(u.shape, np.inf)
			signed = np.zeros(u.shape)
			for run in runs:
				along_u, along_v = run.end[0] - run.start[0], run.end[1] - run.start[1]
				length = hypot(along_u, along_v)
				from_u, from_v = u - run.start[0], v - run.start[1]
				share = (from_u * along_u + from_v * along_v) / length**2
				clamped = np.clip(share, 0.0, 1.0)
				away = np.hypot(from_u - clamped * along_u, from_v - clamped * along_v)
				side = (along_u * from_v - along_v * from_u) * run.inward
				# A tie at a joint goes to the primitive that is met square on.
				ranked = away + np.where(share == clamped, 0.0, FIELD.joint_slack)
				closer = ranked < nearest
				nearest = np.where(closer, ranked, nearest)
				signed = np.where(closer, np.where(side > 0, -away, away), signed)
			for arc in arcs:
				from_u, from_v = u - arc.center[0], v - arc.center[1]
				reach = np.hypot(from_u, from_v)
				past_start = (arc.first[0] * from_v - arc.first[1] * from_u) * arc.turn
				short_of_end = (from_u * arc.last[1] - from_v * arc.last[0]) * arc.turn
				away = np.abs(reach - arc.radius)
				closer = (past_start >= 0) & (short_of_end >= 0) & (away < nearest)
				nearest = np.where(closer, away, nearest)
				signed = np.where(closer, (reach - arc.radius) if arc.convex else (arc.radius - reach), signed)
			return signed

		return distance

	def joined(self, first: Distance, second: Distance, radius: Distance) -> np.ndarray:
		"""Union with a fillet. radius may be an array, so that it changes along the way."""
		return np.maximum(radius, np.minimum(first, second)) - np.hypot(
			np.maximum(radius - first, 0.0), np.maximum(radius - second, 0.0)
		)

	def shared(self, first: Distance, second: Distance, radius: Distance) -> np.ndarray:
		"""Intersection with a rounded edge."""
		return np.minimum(-np.asarray(radius), np.maximum(first, second)) + np.hypot(
			np.maximum(radius + first, 0.0), np.maximum(radius + second, 0.0)
		)

	def cut(self, first: Distance, second: Distance, radius: Distance) -> np.ndarray:
		"""The first without the second, with a rounded edge."""
		return self.shared(first, -second, radius)

	def eased(self, value: Distance, *, start: float, end: float) -> np.ndarray:
		"""Zero at start and one at end, with a level slope at both. end may lie below start."""
		share = np.clip((value - start) / (end - start), 0.0, 1.0)
		return share * share * (3.0 - 2.0 * share)

	def _primitives(self, corners: list[Corner]) -> tuple[list[Run], list[Arc]]:
		"""The straight runs and the arcs of the filleted outline."""
		count = len(corners)
		area = sum(
			x * corners[(index + 1) % count][1] - corners[(index + 1) % count][0] * y
			for index, (x, y, _) in enumerate(corners)
		)
		winding = 1.0 if area > 0 else -1.0

		entries, exits, arcs = [], [], []
		for index, (x, y, radius) in enumerate(corners):
			previous, following = corners[(index - 1) % count], corners[(index + 1) % count]
			reach_in = hypot(x - previous[0], y - previous[1])
			reach_out = hypot(following[0] - x, following[1] - y)
			incoming = ((x - previous[0]) / reach_in, (y - previous[1]) / reach_in)
			outgoing = ((following[0] - x) / reach_out, (following[1] - y) / reach_out)
			turn = atan2(
				incoming[0] * outgoing[1] - incoming[1] * outgoing[0],
				incoming[0] * outgoing[0] + incoming[1] * outgoing[1],
			)
			if abs(turn) < OUTLINE.straight_turn:
				entries.append((x, y))
				exits.append((x, y))
				continue
			half = tan(abs(turn) / 2)
			tangent = min(radius * half, reach_in * OUTLINE.shared_reach, reach_out * OUTLINE.shared_reach)
			radius = tangent / half
			side = 1.0 if turn > 0 else -1.0
			start = (x - incoming[0] * tangent, y - incoming[1] * tangent)
			end = (x + outgoing[0] * tangent, y + outgoing[1] * tangent)
			center = (start[0] - incoming[1] * radius * side, start[1] + incoming[0] * radius * side)
			arm = (start[0] - center[0], start[1] - center[1])
			last = (end[0] - center[0], end[1] - center[1])
			arcs.append(Arc(center, radius, arm, last, side, side == winding))
			entries.append(start)
			exits.append(end)
		runs = [Run(exits[index], entries[(index + 1) % count], winding) for index in range(count)]
		return runs, arcs
