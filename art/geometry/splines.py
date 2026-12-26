"""Smooth curves of several values through stations, for handles whose section changes along the way."""

from __future__ import annotations

import numpy as np


class Spline:
	"""A cubic spline through rows of (place, value, value, ...) whose curvature runs through without a jump.

	It holds its end values beyond the first and the last station. level makes it run level
	into both ends, which suits sizes. Without it the curvature ends at zero, which suits
	the line a handle follows.
	"""

	def __init__(self, stations: tuple[tuple[float, ...], ...], *, level: bool) -> None:
		table = np.array(stations, dtype=np.float64)
		self._places = table[:, 0]
		self._values = table[:, 1:]
		self._slopes = self._solved(level)

	def at(self, place: np.ndarray | float) -> tuple[np.ndarray, ...]:
		"""Every value at a place, one array for each."""
		place = np.clip(place, self._places[0], self._places[-1])
		index = np.clip(np.searchsorted(self._places, place, side="right") - 1, 0, len(self._places) - 2)
		width = self._places[index + 1] - self._places[index]
		t = (place - self._places[index]) / width
		values = []
		for column in range(self._values.shape[1]):
			start, end = self._values[index, column], self._values[index + 1, column]
			leave, arrive = self._slopes[index, column] * width, self._slopes[index + 1, column] * width
			values.append(
				(2 * t**3 - 3 * t**2 + 1) * start
				+ (t**3 - 2 * t**2 + t) * leave
				+ (3 * t**2 - 2 * t**3) * end
				+ (t**3 - t**2) * arrive
			)
		return tuple(values)

	def _solved(self, level: bool) -> np.ndarray:
		"""The slope of every value at every station."""
		steps = np.diff(self._places)
		rises = np.diff(self._values, axis=0) / steps[:, None]
		count = len(self._places)
		matrix = np.eye(count)
		right = np.zeros((count, self._values.shape[1]))
		for index in range(1, count - 1):
			matrix[index, index - 1] = steps[index]
			matrix[index, index] = 2 * (steps[index - 1] + steps[index])
			matrix[index, index + 1] = steps[index - 1]
			right[index] = 3 * (steps[index] * rises[index - 1] + steps[index - 1] * rises[index])
		if not level:
			matrix[0, :2], right[0] = (2.0, 1.0), 3 * rises[0]
			matrix[-1, -2:], right[-1] = (1.0, 2.0), 3 * rises[-1]
		return np.linalg.solve(matrix, right)
