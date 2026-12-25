"use client";

import { useState } from "react";
import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { Day } from "@/components/ui/day-strip/day";
import { DayRow } from "@/components/ui/day-strip/day-row";
import type { StripBar } from "@/components/ui/day-strip/types";
import { loanDates } from "@/lib/dates";
import type { DateRange } from "../../../shared/types";
import { SAMPLE_CLOCK, SAMPLE_RANGES } from "./constants";

/**
 * Three weeks to choose days in, of which the last days are closed. A first press chooses one day, a
 * later day after it makes a range.
 */
export function DayWeeks() {
	const [range, setRange] = useState<DateRange | null>(null);
	const dates = loanDates.at(SAMPLE_CLOCK.NOW);
	const { TODAY } = SAMPLE_CLOCK;
	const { OPEN, BOOKED } = SAMPLE_RANGES;
	const bars: StripBar[] = [{ ...BOOKED, id: "booked", state: "booked" }];
	if (range) bars.push({ ...range, id: "chosen", state: "asks", label: "You" });

	function stateOf(date: string) {
		if (date < OPEN.startDate || date > OPEN.endDate) return "closed";

		return date >= BOOKED.startDate && date <= BOOKED.endDate ? "booked" : "open";
	}

	function choose(date: string) {
		const isExtending = range && range.startDate === range.endDate && date > range.startDate;
		const isAcrossBooked = range && range.startDate < BOOKED.startDate && date > BOOKED.endDate;

		setRange(isExtending && !isAcrossBooked ? { ...range, endDate: date } : { startDate: date, endDate: date });
	}

	return (
		<div role="group" aria-label="Days to borrow" className="border-b pane-narrow:-mx-6">
			{[0, 7, 14].map((offset) => (
				<DayRow
					key={offset}
					layout="week"
					startDate={shiftCalendarDate(TODAY, { days: offset })}
					dayCount={7}
					today={TODAY}
					bars={bars}
					renderDay={(date) => {
						const state = stateOf(date);
						const isChosen = range !== null && date >= range.startDate && date <= range.endDate;

						return (
							<button
								type="button"
								disabled={state !== "open"}
								aria-pressed={isChosen}
								aria-label={`${dates.long({ startDate: date, endDate: date })}${state === "booked" ? ", booked" : ""}`}
								onClick={() => choose(date)}
								className="cursor-pointer text-left -outline-offset-2 disabled:cursor-default"
							>
								<Day
									date={date}
									today={TODAY}
									note="month"
									hasMonth={date === TODAY}
									state={state}
									size="small"
								/>
							</button>
						);
					}}
				/>
			))}
		</div>
	);
}
