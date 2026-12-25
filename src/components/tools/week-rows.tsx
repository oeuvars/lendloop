import type { ReactNode } from "react";
import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import { Day } from "@/components/ui/day-strip/day";
import { DayRow } from "@/components/ui/day-strip/day-row";
import type { StripBar } from "@/components/ui/day-strip/types";
import type { DayState } from "@/lib/booking/types";
import { loanDates } from "@/lib/dates";

/** The weekdays over the weeks, and a row of days for each week. */
export function WeekRows({
	mondays,
	today,
	barsOf,
	stateOf,
	renderCell = (day) => day,
}: {
	/** The first day of each week shown. */
	mondays: string[];
	today: string;
	barsOf: (monday: string) => StripBar[];
	stateOf: (date: string) => DayState;
	/** Wraps the number of a day in what stands in its cell. */
	renderCell?: (day: ReactNode, date: string) => ReactNode;
}) {
	const firstWeek = Array.from(Array(STRIP_DAYS.WEEK).keys(), (days) =>
		shiftCalendarDate(mondays[0], { days }),
	);

	return (
		<>
			<div role="row" className="grid grid-cols-7 pb-1.5 text-data-small text-ink-muted pane-wide:-mt-1">
				{firstWeek.map((date) => (
					<span key={date} role="columnheader" className="pl-2 pane-narrow:pl-1.75">
						{loanDates.weekday(date)}
					</span>
				))}
			</div>
			<div className="border-b">
				{mondays.map((monday) => (
					<DayRow
						key={monday}
						role="row"
						layout="week"
						startDate={monday}
						dayCount={STRIP_DAYS.WEEK}
						today={today}
						bars={barsOf(monday)}
						renderDay={(date) =>
							renderCell(
								<Day
									date={date}
									today={today}
									note="month"
									hasMonth={date === mondays[0]}
									state={stateOf(date)}
								/>,
								date,
							)
						}
					/>
				))}
			</div>
		</>
	);
}
