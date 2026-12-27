"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { classNames } from "@/components/ui/class-names";
import type { StripBar } from "@/components/ui/day-strip/types";
import type { booking } from "@/lib/booking";
import { DATE_WORDS } from "@/lib/dates/constants";
import type { DateWriter } from "@/lib/dates/writer";
import type { DateRange } from "../../../shared/types";
import { positionAfter } from "./calendar-keys";
import { WeekRows } from "./week-rows";

/**
 * A page of weeks to choose days in: a grid with one day in the tab order. Arrows move by a day and a
 * week, Home and End go to the ends of the week, and Page Up and Page Down turn the page. A day that
 * cannot be chosen can still be reached, and does nothing.
 */
export function ToolCalendar({
	labelledBy,
	description,
	weeks,
	page,
	onTurn,
	days,
	heldDays,
	range,
	onChoose,
	isAwaitingDays,
	dates,
	barsOf,
}: {
	/** The id of the title that names the grid. */
	labelledBy: string;
	/** The booked ranges in words. */
	description: string;
	weeks: ReturnType<typeof booking.weeksFor>;
	page: number;
	onTurn: (page: number) => void;
	days: ReturnType<typeof booking.daysFor>;
	/** The days of the person's approved loans on the tool. */
	heldDays: DateRange[];
	range?: DateRange;
	onChoose: (date: string) => void;
	/** Set while the booked days load, when no day can be chosen. */
	isAwaitingDays: boolean;
	dates: DateWriter;
	barsOf: (monday: string) => StripBar[];
}) {
	const descriptionId = useId();
	const gridRef = useRef<HTMLDivElement>(null);
	/** Set by a key press, so that the focus follows the day it moved to. */
	const hasMovedRef = useRef(false);
	const [focusedDate, setFocusedDate] = useState<string>();
	const mondays = weeks.mondaysOn(page);
	const canChoose = (date: string) => !isAwaitingDays && days.canChoose(date, { range });
	const isShown = (date: string | undefined): date is string =>
		date !== undefined && mondays.includes(weeks.mondayOf(date));
	const firstChoosable = weeks.daysOn(page).find(canChoose);
	const tabStop = [focusedDate, range?.startDate, firstChoosable, dates.today].find(isShown) ?? mondays[0];

	// A turned page draws other days, so the focus moves once they are there.
	useLayoutEffect(() => {
		if (!hasMovedRef.current) return;
		hasMovedRef.current = false;
		gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${tabStop}"]`)?.focus();
	}, [tabStop]);

	function move(event: KeyboardEvent<HTMLDivElement>) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const date = event.target instanceof HTMLElement ? event.target.dataset.date : undefined;
		if (!date) return;
		const next = positionAfter(event.key, { date, page, weeks });
		if (!next) return;

		event.preventDefault();
		if (next.date === date) return;
		hasMovedRef.current = true;
		setFocusedDate(next.date);
		if (next.page !== page) onTurn(next.page);
	}

	function nameOf(date: string) {
		const words: string[] = [dates.long({ startDate: date, endDate: date })];
		const isOwn = heldDays.some(({ startDate, endDate }) => date >= startDate && date <= endDate);

		if (isOwn) words.push("booked by you");
		else if (days.isBooked(date)) words.push("booked");
		if (date === dates.today) words.push(DATE_WORDS.TODAY.toLowerCase());

		return words.join(", ");
	}

	return (
		<>
			{/* Outside the grid, which holds rows only. */}
			<p id={descriptionId} className="sr-only">
				{description}
			</p>
			<div
				ref={gridRef}
				role="grid"
				aria-multiselectable="true"
				aria-labelledby={labelledBy}
				aria-describedby={descriptionId}
				onKeyDown={move}
				className="pane-narrow:-mx-6"
			>
				<WeekRows
					mondays={mondays}
					today={dates.today}
					barsOf={barsOf}
					stateOf={(date) => days.stateOf(date, { range })}
					renderCell={(day, date) => (
						<div
							role="gridcell"
							aria-selected={range !== undefined && date >= range.startDate && date <= range.endDate}
							className="grid"
						>
							<button
								type="button"
								data-date={date}
								tabIndex={date === tabStop ? 0 : -1}
								aria-label={nameOf(date)}
								aria-current={date === dates.today ? "date" : undefined}
								aria-disabled={!canChoose(date)}
								onFocus={() => setFocusedDate(date)}
								onClick={() => {
									// Not every browser focuses a button that is clicked.
									setFocusedDate(date);
									if (canChoose(date)) onChoose(date);
								}}
								className={classNames(
									// Raised while focused, so that the ring shows over the bars.
									"grid text-left focus-visible:relative focus-visible:z-10 focus-visible:-outline-offset-2",
									// Keeps a focused day clear of the bar at the foot of a phone.
									"pane-narrow:scroll-mb-28",
									canChoose(date)
										? "cursor-pointer transition-[background-color] duration-100 ease-out hover:bg-(--lift,var(--ground))/55"
										: "cursor-default",
								)}
							>
								{day}
							</button>
						</div>
					)}
				/>
			</div>
		</>
	);
}
