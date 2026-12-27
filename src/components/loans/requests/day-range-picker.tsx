"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { classNames } from "@/components/ui/class-names";
import { booking } from "@/lib/booking";
import type { DateWriter } from "@/lib/dates/writer";
import type { DateRange } from "../../../../shared/types";

/**
 * Fourteen consecutive days starting today, where a range is chosen by pointer or arrow keys.
 * The chosen days take a solid volt block.
 */
export function DayRangePicker({
	days,
	range,
	dates,
	labelledBy,
	onPick,
}: {
	days: string[];
	range: DateRange;
	dates: DateWriter;
	labelledBy: string;
	onPick: (date: string) => void;
}) {
	const groupRef = useRef<HTMLDivElement>(null);
	const [focusedDate, setFocusedDate] = useState<string>();
	const tabStop = focusedDate && days.includes(focusedDate) ? focusedDate : range.startDate;

	function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const current = event.target instanceof HTMLElement ? event.target.dataset.date : undefined;
		if (!current) return;

		const index = days.indexOf(current);
		if (index === -1) return;

		const moves: Record<string, number> = {
			ArrowLeft: index - 1,
			ArrowRight: index + 1,
			ArrowUp: index - 7,
			ArrowDown: index + 7,
			Home: 0,
			End: days.length - 1,
		};
		const nextIndex = moves[event.key];
		if (nextIndex === undefined) return;

		event.preventDefault();
		const target = days[Math.max(0, Math.min(days.length - 1, nextIndex))];
		setFocusedDate(target);
		groupRef.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus();
	}

	return (
		<div
			ref={groupRef}
			role="group"
			aria-labelledby={labelledBy}
			onKeyDown={moveFocus}
			className="grid grid-cols-7 gap-px overflow-hidden rounded-panel border bg-rule @min-[48rem]:grid-cols-[repeat(14,minmax(0,1fr))]"
		>
			{days.map((date) => {
				const isSelected = date >= range.startDate && date <= range.endDate;
				const isToday = date === dates.today;
				const dayNumber = Number(date.slice(8));
				const label = booking.freeWindow.dayLabel(date, { dates });

				return (
					<button
						key={date}
						type="button"
						data-date={date}
						tabIndex={date === tabStop ? 0 : -1}
						aria-pressed={isSelected}
						aria-current={isToday ? "date" : undefined}
						aria-label={`${dates.long({ startDate: date, endDate: date })}${isToday ? ", today" : ""}`}
						onFocus={() => setFocusedDate(date)}
						onClick={() => {
							setFocusedDate(date);
							onPick(date);
						}}
						className={classNames(
							"flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center px-1 py-2.5 text-center transition-[scale,background-color,color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink motion-safe:active:scale-[0.96] motion-reduce:transition-[background-color,color] @min-[48rem]:items-start @min-[48rem]:px-1.5 @min-[48rem]:text-left @min-[62rem]:px-3",
							isSelected
								? "bg-volt text-on-volt"
								: "bg-surface text-ink hover:bg-ground/60",
						)}
					>
						<span className="text-heading font-title leading-none tabular-nums">{dayNumber}</span>
						<span
							className={classNames(
								"mt-1 text-data-small leading-none",
								isSelected ? "text-on-volt" : "text-ink-muted",
							)}
						>
							{label}
						</span>
					</button>
				);
			})}
		</div>
	);
}
