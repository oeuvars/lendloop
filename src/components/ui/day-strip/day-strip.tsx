import type { ComponentProps } from "react";
import { shiftCalendarDate } from "../calendar-date";
import { classNames } from "../class-names";
import { STRIP_DAYS } from "./constants";
import { Day } from "./day";
import { DayRow } from "./day-row";
import { StripLayout } from "./strip-layout";
import type { DayCount, StripBar, StripNotes } from "./types";

/**
 * The days around a loan, drawn as one picture that screen readers hear as `label`. It takes its
 * days from the bars unless `startDate` says otherwise.
 *
 * Fourteen days show as one row from 50rem of the `pane` container, and as two weeks under it,
 * where the notes give way to their `summary`. In a narrow pane the days reach both its edges.
 */
export function DayStrip({
	label,
	today,
	bars,
	notes,
	startDate,
	dayCount,
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	/** What the strip shows, as a sentence. */
	label: string;
	/** The community's `YYYY-MM-DD` date. */
	today: string;
	bars: StripBar[];
	notes?: StripNotes;
	/** `YYYY-MM-DD` of the first day, to choose the days shown. */
	startDate?: string;
	/** How many days to show from `startDate`. */
	dayCount?: DayCount;
}) {
	const shown = new StripLayout({ today, bars, notes: notes?.days, startDate, dayCount });
	const isFortnight = shown.dayCount === STRIP_DAYS.FORTNIGHT;
	const weekStarts = [0, STRIP_DAYS.WEEK].map((days) => shiftCalendarDate(shown.startDate, { days }));

	return (
		<div data-slot="day-strip" className={classNames("relative", className)} {...props}>
			<div role="img" aria-label={label}>
				<div aria-hidden="true">
					<DayRow
						layout="strip"
						startDate={shown.startDate}
						dayCount={shown.dayCount}
						today={today}
						bars={bars}
						notes={notes}
						className={classNames("pane-narrow:-mx-6", isFortnight && "hidden @min-[50rem]/pane:block")}
					/>
					{isFortnight && (
						<div className="border-b pane-narrow:-mx-6 @min-[50rem]/pane:hidden">
							{weekStarts.map((weekStart) => (
								<DayRow
									key={weekStart}
									layout="week"
									startDate={weekStart}
									dayCount={STRIP_DAYS.WEEK}
									today={today}
									bars={bars}
									renderDay={(date) => <Day date={date} today={today} note="weekday" size="small" />}
								/>
							))}
						</div>
					)}
				</div>
			</div>
			{/* Outside the picture, so that a screen reader gets the notes at every width. */}
			{notes && (
				<p
					className={
						isFortnight
							? "mt-3 text-small whitespace-pre-line text-ink-muted @min-[50rem]/pane:sr-only"
							: "sr-only"
					}
				>
					{notes.summary}
				</p>
			)}
		</div>
	);
}
