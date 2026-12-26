"""Contracts of the tent."""

from __future__ import annotations

from typing import NamedTuple


class Side(NamedTuple):
	"""Which way one panel of the flysheet faces."""

	#: Unit direction in plan from the corner the panel starts at to the one it ends at.
	along: tuple[float, float]
	#: Unit direction in plan out of the tent.
	outward: tuple[float, float]
