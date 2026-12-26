"""Contracts between the parts of the claw hammer."""

from __future__ import annotations

from typing import NamedTuple


class Ring(NamedTuple):
	"""One oval cross section of a part of the handle."""

	#: Place along the handle.
	x: float
	#: How far the ring lies outside the wood's section, negative inside it.
	proud: float
	#: Share of that oval that is left, one for the whole and zero for its middle.
	share: float = 1.0
