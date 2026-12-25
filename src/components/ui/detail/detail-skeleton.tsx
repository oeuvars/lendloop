"use client";

import { useSyncExternalStore } from "react";
import { clock } from "@/lib/clock";
import { classNames } from "../class-names";
import { DayStrip } from "../day-strip/day-strip";
import { Skeleton } from "../skeleton";
import { DETAIL_SKELETON } from "./constants";

/** A name and its facts, as one column of the placeholder. */
function FactsPlaceholder({ className }: { className: string }) {
	return (
		<div className={classNames("min-w-0", className)}>
			<Skeleton className="mt-1.5 h-5 w-22.5 max-w-full" />
			<div className="mt-5.25 grid gap-5.25">
				{DETAIL_SKELETON.FACT_WIDTHS.map((width) => (
					<div key={width} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center">
						<Skeleton className="h-2.25 w-11" />
						<Skeleton className="h-3 max-w-full" style={{ width }} />
					</div>
				))}
			</div>
		</div>
	);
}

/**
 * A week from today with nothing in it. The server may not read the clock, so there and on the first
 * render of a client it is a strip of the same height without numbers.
 */
function WeekPlaceholder() {
	const today = useSyncExternalStore(
		clock.subscribe,
		() => clock.today({ at: clock.snapshot() }),
		() => null,
	);

	if (today) return <DayStrip label="" today={today} bars={[]} />;

	return (
		// To both edges of a narrow pane, where the pane's own padding would squeeze seven days.
		<div className="-mx-6 grid h-39 grid-cols-7 border-y pane-wide:mx-0">
			{Array.from(Array(DETAIL_SKELETON.DAY_COUNT).keys(), (day) => (
				<div key={day} className="border-l first:border-l-0" />
			))}
		</div>
	);
}

/**
 * Stands where an opened thing will be: its title and specifications, a question, a week of empty
 * days and two columns of facts. The blocks hold the heights of what replaces them, so that the
 * question and the days do not move when it arrives.
 */
export function DetailSkeleton() {
	return (
		<div data-slot="detail-skeleton" aria-hidden="true">
			<div className="h-16 pt-3">
				<Skeleton className="h-11 w-70 max-w-full" />
			</div>
			<div className="mt-4 grid h-14.5 content-start gap-2.25 pt-0.5">
				{DETAIL_SKELETON.SPECIFICATION_WIDTHS.map((width) => (
					<Skeleton key={width} className="h-2.25 max-w-full" style={{ width }} />
				))}
			</div>
			<div className="mt-32 h-7.75">
				<Skeleton className="h-5 w-107.5 max-w-full" />
			</div>
			<div className="mt-6">
				<WeekPlaceholder />
			</div>
			<div className="mt-8 grid pane-wide:grid-cols-2">
				<FactsPlaceholder className="pane-wide:pr-8" />
				<FactsPlaceholder className="mt-8 border-t pt-6 pane-wide:mt-0 pane-wide:border-t-0 pane-wide:border-l pane-wide:pt-0 pane-wide:pl-8" />
			</div>
		</div>
	);
}
