"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { DayButton, DayPicker, labelDayButton, type ChevronProps, type DayButtonProps } from "react-day-picker";
import type { DateRange } from "../../../shared/types";
import {
	countCalendarDays,
	describeCalendarDate,
	formatCalendarDate,
	parseCalendarDate,
	shiftCalendarDate,
} from "./calendar-date";
import { classNames } from "./class-names";
import { CALENDAR } from "./constants";
import { useField, useFieldControl } from "./field";
import { ChevronLeftGlyph, ChevronRightGlyph } from "./glyphs";

function watchWidth(onChange: () => void) {
	const query = window.matchMedia(CALENDAR.TWO_MONTHS_QUERY);
	query.addEventListener("change", onChange);
	return () => query.removeEventListener("change", onChange);
}

function isWide() {
	return window.matchMedia(CALENDAR.TWO_MONTHS_QUERY).matches;
}

// The server cannot know the width, so it renders the phone's single month.
function isWideOnServer() {
	return false;
}

function CalendarChevron({ orientation }: ChevronProps) {
	return orientation === "left" ? <ChevronLeftGlyph /> : <ChevronRightGlyph />;
}

function CalendarDayButton({ className, modifiers, ...props }: DayButtonProps) {
	return (
		<DayButton
			modifiers={modifiers}
			className={classNames(
				"relative flex size-full cursor-pointer items-center justify-center text-data tabular-nums hover:bg-surface-raised focus-visible:z-10 focus-visible:-outline-offset-2",
				modifiers.disabled && "cursor-default text-ink/35 hover:bg-transparent",
				modifiers.booked && "bg-ink/8 text-ink-muted line-through decoration-2 hover:bg-ink/8",
				// Ink is light in the dark theme, so the ring on volt is black in both.
				modifiers.selected &&
					"bg-volt text-on-volt selection:bg-ink selection:text-ground hover:bg-volt focus-visible:outline-on-volt",
				(modifiers.range_start || modifiers.range_end) &&
					"after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-on-volt",
				modifiers.today &&
					"before:absolute before:bottom-1.5 before:left-1/2 before:size-1 before:-translate-x-1/2 before:rounded-full before:bg-current",
				className,
			)}
			{...props}
		/>
	);
}

function describeDayButton(...args: Parameters<typeof labelDayButton>) {
	const [, modifiers] = args;
	const label = labelDayButton(...args);
	return modifiers.booked ? `${label}, ${CALENDAR.BOOKED_SUFFIX}` : label;
}

function describeSelection({
	range,
	canExtend,
	maximumDays,
}: {
	range?: DateRange;
	canExtend: boolean;
	maximumDays: number;
}) {
	if (!range) return CALENDAR.NONE_SELECTED;

	const days = countCalendarDays(range);
	const length = `${days} ${days === 1 ? CALENDAR.DAY_ONE : CALENDAR.DAY_MANY}`;
	const dates =
		days === 1
			? describeCalendarDate(range.startDate)
			: `${describeCalendarDate(range.startDate)} to ${describeCalendarDate(range.endDate)}`;
	const sentence = `${dates}, ${length}.`;

	return canExtend ? `${sentence} ${CALENDAR.EXTEND} ${maximumDays} ${CALENDAR.DAY_MANY}.` : sentence;
}

/**
 * Picks a loan's dates. The first day chosen is a one-day range, a later day extends it, and
 * choosing it again clears it. A day that would pass `maximumDays` or cross a booked day
 * starts a new range there, and so does any day once a longer range is complete. Every
 * range it reports is one the server accepts.
 *
 * All dates are `YYYY-MM-DD`. `today` is the community's current date. Take the two limits
 * from `LOAN_POLICY` in `shared/constants.ts`: `maximumDays` is `MAX_RANGE_DAYS` (both ends
 * counted) and `bookingWindowDays` is `MAX_LEAD_DAYS`. The window limits the start, so a
 * range that starts inside it may end after it.
 */
export function DateRangeCalendar({
	range,
	onRangeChange,
	today,
	bookedRanges,
	maximumDays,
	bookingWindowDays,
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	range?: DateRange;
	onRangeChange: (range: DateRange | undefined) => void;
	today: string;
	/** Days already lent out, both ends included. */
	bookedRanges: DateRange[];
	maximumDays: number;
	bookingWindowDays: number;
}) {
	const field = useField();
	const { "aria-invalid": isInvalid, ...control } = useFieldControl(props);
	const hasTwoMonths = useSyncExternalStore(watchWidth, isWide, isWideOnServer);

	const lastStart = shiftCalendarDate(today, { days: bookingWindowDays });
	const isBooked = (day: string) =>
		bookedRanges.some((booked) => day >= booked.startDate && day <= booked.endDate);
	const canStart = (day: string) => day >= today && day <= lastStart && !isBooked(day);
	// A one-day range is still open: a later day can become its end.
	const openStart =
		range && range.startDate === range.endDate && canStart(range.startDate) ? range.startDate : undefined;
	const canEnd = (day: string) =>
		openStart !== undefined &&
		day > openStart &&
		day <= shiftCalendarDate(openStart, { days: maximumDays - 1 }) &&
		!bookedRanges.some((booked) => booked.startDate <= day && booked.endDate >= openStart);
	const navigationButtonClasses =
		"flex size-11 cursor-pointer items-center justify-center focus-visible:-outline-offset-2 aria-disabled:cursor-default aria-disabled:opacity-30";

	function chooseDay(day: string) {
		if (day === openStart) {
			onRangeChange(undefined);
			return;
		}

		onRangeChange({ startDate: openStart !== undefined && canEnd(day) ? openStart : day, endDate: day });
	}

	return (
		<div
			data-slot="date-range-calendar"
			data-invalid={isInvalid ? true : undefined}
			role="group"
			aria-labelledby={field?.labelId}
			aria-label={field ? undefined : CALENDAR.NAME}
			className={classNames("max-w-full", className)}
			{...props}
			{...control}
		>
			<DayPicker
				mode="range"
				selected={range && { from: parseCalendarDate(range.startDate), to: parseCalendarDate(range.endDate) }}
				onSelect={(suggestion, day) => chooseDay(formatCalendarDate(day))}
				today={parseCalendarDate(today)}
				defaultMonth={parseCalendarDate(range?.startDate ?? today)}
				startMonth={parseCalendarDate(today)}
				endMonth={parseCalendarDate(shiftCalendarDate(lastStart, { days: maximumDays - 1 }))}
				numberOfMonths={hasTwoMonths ? 2 : 1}
				weekStartsOn={CALENDAR.WEEK_STARTS_ON}
				navLayout="after"
				disabled={(date) => {
					const day = formatCalendarDate(date);
					return !canStart(day) && !canEnd(day);
				}}
				modifiers={{ booked: (date: Date) => isBooked(formatCalendarDate(date)) }}
				labels={{ labelDayButton: describeDayButton }}
				components={{ Chevron: CalendarChevron, DayButton: CalendarDayButton }}
				classNames={{
					root: "w-fit max-w-full",
					months: "flex flex-wrap items-start gap-x-6 gap-y-4",
					// Seven 44px cells and the left rule.
					month: "relative w-[calc(19.25rem+1px)] max-w-full",
					month_caption: "flex h-11 items-center text-data",
					nav: "absolute top-0 right-0 flex",
					button_previous: navigationButtonClasses,
					button_next: navigationButtonClasses,
					month_grid: "w-full table-fixed border-separate border-spacing-0 border-t border-l bg-surface",
					weekday: "h-8 border-r border-b text-data-small font-normal text-ink-muted",
					day: "h-11 border-r border-b p-0",
					// Volt rules inside the selection keep it one block. An empty cell that stands for a day
					// of the month beside it keeps the grid's rules.
					selected: "not-data-outside:border-volt",
				}}
			/>
			<ul aria-label={CALENDAR.LEGEND_NAME} className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-data">
				<li className="flex items-center gap-2">
					<span aria-hidden="true" className="size-4 border-b-4 border-on-volt bg-volt" />
					{CALENDAR.SELECTED}
				</li>
				<li className="flex items-center gap-2">
					<span
						aria-hidden="true"
						className="relative size-4 border bg-ink/8 after:absolute after:inset-x-0 after:top-1/2 after:h-0.5 after:-translate-y-1/2 after:bg-ink-muted"
					/>
					{CALENDAR.BOOKED}
				</li>
				<li className="flex items-center gap-2">
					<span aria-hidden="true" className="flex size-4 items-center justify-center">
						<span className="size-1 rounded-full bg-ink" />
					</span>
					{CALENDAR.TODAY}
				</li>
			</ul>
			<p data-slot="date-range-status" role="status" className="mt-3 text-small">
				{describeSelection({ range, maximumDays, canExtend: openStart !== undefined })}
			</p>
		</div>
	);
}
