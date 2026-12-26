"""Contracts between the parts of the jigsaw."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Teeth:
	"""The teeth of one kind of blade. They all point at the shank, as a jigsaw cuts on the upstroke."""

	#: Distance from one tooth to the next.
	pitch: float
	#: Depth of a gullet behind the line of the points.
	depth: float
	#: Share of the pitch that the steep face takes, on the shank's side of a point. The long back takes the rest.
	face: float
