import type { ComponentProps } from "react";
import { loanDates } from "@/lib/dates";
import { DATE_WORDS } from "@/lib/dates/constants";
import { classNames } from "../class-names";

/**
 * The number of one day, with a note beside it. It fills its cell, and today carries an ink bar
 * on the rule above it. In a narrow pane it is small.
 *
 * `note="weekday"` writes the weekday. `note="month"` writes the month on the first of a month and
 * where `hasMonth` is set. On today, a day of medium size in a wide pane says "Today" instead.
 */
export function Day({
	date,
	today,
	note,
	hasMonth = false,
	state = "open",
	size = "medium",
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	/** `YYYY-MM-DD`. */
	date: string;
	/** The community's `YYYY-MM-DD` date. */
	today: string;
	note: "weekday" | "month";
	hasMonth?: boolean;
	/**
	 * `closed` is outside the days that can be chosen, such as one that has passed, and `booked` is taken.
	 * Both are written fainter.
	 */
	state?: "open" | "closed" | "booked";
	/** `small` is for fourteen days in one row or two, where "Today" has no room. */
	size?: "medium" | "small";
}) {
	const number = Number(date.slice(8));
	const isToday = date === today;
	const isNamedToday = isToday && size === "medium";
	const word =
		note === "weekday"
			? loanDates.weekday(date)
			: hasMonth || number === 1
				? loanDates.month(date)
				: null;

	return (
		<div
			data-slot="day"
			data-state={state}
			className={classNames(
				"relative flex size-full items-baseline gap-1.5 pt-2 pl-2 text-heading font-normal whitespace-nowrap text-ink",
				size === "small" ? "gap-1 pl-1.5 text-body" : "pane-narrow:gap-1 pane-narrow:pl-1.5 pane-narrow:text-body",
				// Under 22rem a cell can be narrower than a number and a weekday at the usual spacing.
				"pane-narrow:@max-[22rem]/pane:gap-0.5 pane-narrow:@max-[22rem]/pane:pl-0.5",
				state === "closed" && "text-ink-muted/60",
				state === "booked" && "text-ink-muted",
				isToday && "before:absolute before:-top-px before:right-0 before:-left-px before:h-0.75 before:bg-ink forced-colors:before:bg-[CanvasText] forced-colors:before:forced-color-adjust-none",
				className,
			)}
			{...props}
		>
			<span>{number}</span>
			{word && (
				<span
					className={classNames(
						"text-data-small text-ink-muted",
						isToday && "text-ink",
						state === "closed" && "text-ink-muted/60",
						isNamedToday && "pane-wide:hidden",
					)}
				>
					{word}
				</span>
			)}
			{isNamedToday && <span className="hidden text-data-small text-ink pane-wide:inline">{DATE_WORDS.TODAY}</span>}
		</div>
	);
}
