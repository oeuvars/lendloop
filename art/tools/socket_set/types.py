"""Contracts shared by the assemblies of the socket set."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Station:
	"""Where one socket stands on the rail and how big it is."""

	#: Size across the flats (mm).
	size: int
	#: Position along the rail.
	x: float
	#: Position across the rail.
	y: float
	#: Outer radius.
	radius: float
	#: Height from its foot to its mouth.
	height: float
