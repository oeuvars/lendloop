"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PaneBoundary } from "@/components/shell/pane-boundary";
import { useDates } from "@/components/shell/use-dates";
import { classNames } from "@/components/ui/class-names";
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
	const stickyRef = useRef<HTMLDivElement>(null);
	const [pickedRange, setPickedRange] = useState<DateRange>();
	const [isScrolled, setIsScrolled] = useState(false);

	useEffect(() => {
		if (hasHeadingAbove) return;
		const sticky = stickyRef.current;
		const pane = sticky?.closest<HTMLElement>('[data-slot="raised-pane"]');
		if (!sticky) return;

		function update() {
			if (!sticky) return;
			const isPaneScrolling = pane !== null && pane !== undefined && pane.scrollHeight > pane.clientHeight + 1;
			// Desktop scrolls the raised pane; phones scroll the window after the bar clears.
			setIsScrolled(
				isPaneScrolling
					? pane.scrollTop > 0
					: window.scrollY > 0 && sticky.getBoundingClientRect().top <= 1,
			);
		}

		update();
		pane?.addEventListener("scroll", update, { passive: true });
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update, { passive: true });
		return () => {
			pane?.removeEventListener("scroll", update);
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, [hasHeadingAbove]);

	if (hasHeadingAbove) {
		return <Subheading className="text-heading">{EMPTY_REQUESTS.TITLE}</Subheading>;
	}

	const days = booking.freeWindow.daysFrom(dates.today);
	const defaultWeekend = booking.freeWindow.comingWeekend(dates.today);
	// Reset to the coming weekend if a previously picked range has passed past midnight.
	const range = pickedRange && pickedRange.endDate >= dates.today ? pickedRange : defaultWeekend;

	return (
		<div data-slot="no-requests" className="@container flex flex-col">
			{/* Flush with the pane's edges so scrolled cards never peek above or beside the header. */}
			<div
				ref={stickyRef}
				data-slot="no-requests-sticky"
				className="sticky top-0 z-10 -mx-6 -mt-3 bg-surface-raised px-6 pt-3 pb-4 pane-wide:-mx-10 pane-wide:-mt-10 pane-wide:px-10 pane-wide:pt-10 pane-wide:pb-5"
			>
				<Heading
					id={titleId}
					className="text-display-2 [--display-2:min(3.5rem,11cqi)] motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]"
				>
					{EMPTY_REQUESTS.TITLE}
				</Heading>
				<p className="mt-2.5 max-w-2xl text-pretty text-lead text-ink-muted motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_100ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
					{EMPTY_REQUESTS.NOTE}
				</p>
				<div className="mt-6 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_200ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
					<DayRangePicker
						days={days}
						range={range}
						dates={dates}
						labelledBy={titleId}
						onPick={(date) => setPickedRange(booking.freeWindow.rangeAfter(date, { range, today: dates.today }))}
					/>
				</div>
				<div
					aria-hidden="true"
					data-slot="no-requests-fade"
					className={classNames(
						"pointer-events-none absolute inset-x-0 top-full h-12 bg-linear-to-b from-surface-raised via-surface-raised/80 to-transparent transition-opacity duration-150 ease-(--ease-ui) pane-wide:h-16",
						isScrolled ? "opacity-100" : "opacity-0",
					)}
				/>
			</div>
			<PaneBoundary title={EMPTY_REQUESTS.FAILURE} hasHeadingAbove>
				<FreeToolResults range={range} dates={dates} />
			</PaneBoundary>
		</div>
	);
}
