import { useId, type ComponentProps, type ReactNode } from "react";
import { classNames } from "../class-names";
import { STRIP_DAYS } from "./constants";
import { Day } from "./day";
import { LoanBar } from "./loan-bar";
import { StripLayout } from "./strip-layout";
import type { DayCount, RowLayout, StripBar, StripNotes } from "./types";

/**
 * A row of days with bars across them. It draws the rules between the days, so whatever
 * `renderDay` returns for a day stands in a ruled cell and should fill it. The bars are hidden
 * from screen readers and let the pointer through; the days are whatever they are rendered as.
 *
 * A row of weeks has a rule above it only, so close a stack of them with `border-b`.
 */
export function DayRow({
	startDate,
	dayCount,
	today,
	layout,
	bars,
	notes,
	renderDay,
	className,
	style,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	/** `YYYY-MM-DD` of the first day. */
	startDate: string;
	dayCount: DayCount;
	/** The community's `YYYY-MM-DD` date. */
	today: string;
	/** `strip` for a row that explains a loan, `week` for one of several stacked. */
	layout: RowLayout;
	bars: StripBar[];
	notes?: Pick<StripNotes, "label" | "days">;
	renderDay?: (date: string) => ReactNode;
}) {
	const hatchId = useId();
	const row = new StripLayout({ today, bars, notes: notes?.days, startDate, dayCount, rowLayout: layout });
	const shareOf = (days: number) => `${(days / row.dayCount) * 100}%`;

	return (
		<div
			data-slot="day-row"
			className={classNames("relative border-t", layout === "strip" && "border-b", className)}
			style={{ height: row.height, ...style }}
			{...props}
		>
			<div
				className="grid h-full"
				style={{ gridTemplateColumns: `repeat(${row.dayCount}, minmax(0, 1fr))` }}
			>
				{row.days.map((date) => (
					<div key={date} className="grid min-w-0 border-l first:border-l-transparent">
						{renderDay ? (
							renderDay(date)
						) : (
							<Day
								date={date}
								today={today}
								note="weekday"
								size={row.dayCount === STRIP_DAYS.FORTNIGHT ? "small" : "medium"}
							/>
						)}
					</div>
				))}
			</div>
			{row.sharedDays.length > 0 && (
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 w-full text-ink"
					style={{ top: row.hatchTop, height: `calc(100% - ${row.hatchTop}px)` }}
				>
					<defs>
						<pattern
							id={hatchId}
							width="7"
							height="7"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(45)"
						>
							<path d="M0 0V7" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
						</pattern>
					</defs>
					{row.sharedDays.map(({ column, span }) => (
						<rect
							key={column}
							x={shareOf(column)}
							width={shareOf(span)}
							height="100%"
							fill={`url(#${hatchId})`}
						/>
					))}
				</svg>
			)}
			<div aria-hidden="true" className="pointer-events-none absolute inset-0">
				{row.bars.map(({ bar, column, span, top, continuesBefore, continuesAfter, meetsPrevious }) => (
					<div
						key={bar.id}
						className={classNames("absolute", meetsPrevious && "pl-0.5")}
						style={{ top, left: shareOf(column), width: shareOf(span) }}
					>
						<LoanBar
							state={bar.state}
							label={bar.label}
							note={bar.note}
							size={layout === "week" ? "small" : "medium"}
							continuesBefore={continuesBefore}
							continuesAfter={continuesAfter}
						/>
					</div>
				))}
			</div>
			{notes && row.notes.length > 0 && (
				<div className="pointer-events-none absolute inset-0">
					{row.noteLabelColumn !== null && (
						<span
							className="absolute flex h-5.25 items-center bg-surface-raised pr-1.5 pl-1.75 text-small whitespace-nowrap text-ink-muted"
							style={{ top: row.notesTop, left: shareOf(row.noteLabelColumn) }}
						>
							{notes.label}
						</span>
					)}
					{row.notes.map(({ note, column }) => (
						<span
							key={note.date}
							className={classNames(
								"absolute flex h-5.25 items-center pl-1.75 text-data-small whitespace-nowrap",
								note.isQuiet && "text-ink-muted",
							)}
							style={{ top: row.notesTop, left: shareOf(column) }}
						>
							{note.text}
						</span>
					))}
				</div>
			)}
		</div>
	);
}
