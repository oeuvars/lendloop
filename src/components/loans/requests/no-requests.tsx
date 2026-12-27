"use client";

import { useId, useState } from "react";
import { PaneBoundary } from "@/components/shell/pane-boundary";
import { useDates } from "@/components/shell/use-dates";
import { Heading, Subheading } from "@/components/ui/heading";
import { booking } from "@/lib/booking";
import type { DateRange } from "../../../../shared/types";
import { EMPTY_REQUESTS } from "../constants";
import { DayRangePicker } from "./day-range-picker";
import { FreeToolResults } from "./free-tool-results";

/**
 * The person has not asked for a tool yet. Offers fourteen days starting with the coming weekend
 * and lists the tools free on all chosen days.
 */
export function NoRequests({
	hasHeadingAbove = false,
}: {
	/** Set where a heading stands over the notice, as over a list. */
	hasHeadingAbove?: boolean;
}) {
	const dates = useDates();
	const titleId = useId();
	const [pickedRange, setPickedRange] = useState<DateRange>();

	if (hasHeadingAbove) {
		return <Subheading className="text-heading">{EMPTY_REQUESTS.TITLE}</Subheading>;
	}

	const days = booking.freeWindow.daysFrom(dates.today);
	const defaultWeekend = booking.freeWindow.comingWeekend(dates.today);
	// Reset to the coming weekend if a previously picked range has passed past midnight.
	const range = pickedRange && pickedRange.endDate >= dates.today ? pickedRange : defaultWeekend;

	return (
		<div data-slot="no-requests" className="@container flex flex-col">
			<Heading id={titleId} className="text-display-2 [--display-2:min(3.5rem,11cqi)]">
				{EMPTY_REQUESTS.TITLE}
			</Heading>
			<p className="mt-2.5 max-w-2xl text-pretty text-lead text-ink-muted">{EMPTY_REQUESTS.NOTE}</p>
			<div className="mt-6">
				<DayRangePicker
					days={days}
					range={range}
					dates={dates}
					labelledBy={titleId}
					onPick={(date) => setPickedRange(booking.freeWindow.rangeAfter(date, { range, today: dates.today }))}
				/>
			</div>
			<PaneBoundary title={EMPTY_REQUESTS.FAILURE} hasHeadingAbove>
				<FreeToolResults range={range} dates={dates} />
			</PaneBoundary>
		</div>
	);
}
