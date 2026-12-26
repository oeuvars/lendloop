"""Base, column and head grown into one field, so that the lines of the column run on into the head."""

from __future__ import annotations

import numpy as np

from geometry import Geometry
from geometry.types import Bounds, Field

from .base_form import BaseForm
from .column_form import ColumnForm
from .constants import BASE, HEAD, MOULDING
from .head_form import HeadForm


class BodyForm:
	"""Owns the three forms and joins them with their fillets."""

	def __init__(self, geometry: Geometry) -> None:
		self.geometry = geometry
		self.base = BaseForm(geometry)
		self._column = ColumnForm(geometry)
		self._head = HeadForm()

	@property
	def bounds(self) -> Bounds:
		room = MOULDING.clearance
		top = max(row[2] for row in HEAD.stations)
		return (
			(HEAD.nose[0] - room, -BASE.half_depth - room, BASE.span_z[0] - room),
			(max(HEAD.back[0], BASE.span_x[1]) + room, BASE.half_depth + room, top + room),
		)

	def field(self) -> Field:
		"""The signed distance of the whole body."""
		fields = self.geometry.fields
		base, column, head = self.base.field(), self._column.field(), self._head.field()

		def distance(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
			upper = fields.joined(column(x, y, z), head(x, y, z), MOULDING.head_fillet)
			return fields.joined(base(x, y, z), upper, self._foot_fillet(x))

		return distance

	def _foot_fillet(self, x: np.ndarray) -> np.ndarray:
		"""The radius of the column's foot: small before the bowl, wide at its flanks, small at the back."""
		fields = self.geometry.fields
		front, side, back = MOULDING.base_fillets
		start, grown, shrinking, end = MOULDING.fillet_turns
		radius = front + (side - front) * fields.eased(x, start=start, end=grown)
		return radius + (back - side) * fields.eased(x, start=shrinking, end=end)
