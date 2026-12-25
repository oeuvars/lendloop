import { countCalendarDays, shiftCalendarDate } from "../calendar-date";
import { NOTE_ROW, STRIP_DAYS, STRIP_ROW, WEEK_ROW } from "./constants";
import type { DayCount, DayRun, PlacedBar, PlacedNote, RowLayout, StripBar, StripNote } from "./types";

/**
 * Where everything stands in a row of days: which days it shows, the line, cuts and joins of every
 * bar, the days that two requests share, the notes, and the height that holds them.
 */
export class StripLayout {
	readonly startDate: string;
	readonly dayCount: DayCount;
	/** The `YYYY-MM-DD` of every day shown. */
	readonly days: string[];
	/** The bars with at least one day in view. */
	readonly bars: PlacedBar[];
	/** The notes whose day is in view. */
	readonly notes: PlacedNote[];
	/** Days asked for by two requests or more. */
	readonly sharedDays: DayRun[];
	/** The day the label of the notes starts on, or null when the notes leave it no room. */
	readonly noteLabelColumn: number | null;
	/** Lines the bars take. */
	readonly lineCount: number;
	/** Height of the row, its rules included (in pixels). */
	readonly height: number;
	/** Top of the hatch (in pixels). */
	readonly hatchTop: number;
	/** Top of the words of the notes (in pixels). */
	readonly notesTop: number;

	private readonly firstLineTop: number;
	private readonly lineStep: number;

	/**
	 * Without `startDate` the days are chosen from the bars, and a note dated after the last bar
	 * counts as part of them. `dayCount` counts from `startDate`.
	 */
	constructor({
		today,
		bars,
		notes = [],
		startDate,
		dayCount = STRIP_DAYS.WEEK,
		rowLayout = "strip",
	}: {
		today: string;
		bars: StripBar[];
		notes?: StripNote[];
		startDate?: string;
		dayCount?: DayCount;
		rowLayout?: RowLayout;
	}) {
		const shown = startDate ? { startDate, dayCount } : this.daysAround({ today, bars, notes });
		this.startDate = shown.startDate;
		this.dayCount = shown.dayCount;
		this.days = Array.from(Array(this.dayCount).keys(), (days) => shiftCalendarDate(this.startDate, { days }));

		const isWeek = this.dayCount === STRIP_DAYS.WEEK;
		const stripTop = isWeek ? STRIP_ROW.FIRST_LINE_TOP : STRIP_ROW.DENSE_FIRST_LINE_TOP;
		this.firstLineTop = rowLayout === "week" ? WEEK_ROW.FIRST_LINE_TOP : stripTop;
		this.lineStep = rowLayout === "week" ? WEEK_ROW.LINE_STEP : STRIP_ROW.LINE_STEP;
		this.hatchTop = rowLayout === "week" ? WEEK_ROW.HATCH_TOP : STRIP_ROW.HATCH_TOP;

		this.bars = this.placedBars(bars);
		this.lineCount = this.bars.reduce((count, { line }) => Math.max(count, line + 1), 0);
		this.sharedDays = this.sharedRuns();
		this.notes = notes
			.map((note) => ({ note, column: this.columnOf(note.date) }))
			.filter(({ column }) => column >= 0 && column < this.dayCount);
		this.noteLabelColumn = this.labelColumn();
		this.notesTop = this.topOf(this.lineCount) + NOTE_ROW.INSET;
		this.height = this.heightAs(rowLayout);
	}

	private daysAround({ today, bars, notes }: { today: string; bars: StripBar[]; notes: StripNote[] }): {
		startDate: string;
		dayCount: DayCount;
	} {
		if (bars.length === 0) return { startDate: today, dayCount: STRIP_DAYS.WEEK };

		const first = bars.map((bar) => bar.startDate).sort()[0];
		const ends = [...bars.map((bar) => bar.endDate), ...notes.map((note) => note.date)].sort();
		const last = ends[ends.length - 1];
		const length = countCalendarDays({ startDate: first, endDate: last });

		if (length < STRIP_DAYS.WEEK) {
			return { startDate: shiftCalendarDate(first, { days: -1 }), dayCount: STRIP_DAYS.WEEK };
		}
		if (length === STRIP_DAYS.WEEK) return { startDate: first, dayCount: STRIP_DAYS.WEEK };
		if (length <= STRIP_DAYS.FORTNIGHT) return { startDate: first, dayCount: STRIP_DAYS.FORTNIGHT };

		return {
			startDate: shiftCalendarDate(last, { days: -STRIP_DAYS.BEFORE_LAST }),
			dayCount: STRIP_DAYS.FORTNIGHT,
		};
	}

	/** Each late bar, keyed by the loan that ran out the day before it starts. */
	private lateBars(bars: StripBar[]) {
		const lateBars = new Map<StripBar, StripBar>();

		for (const late of bars.filter((bar) => bar.state === "late")) {
			const dayBefore = shiftCalendarDate(late.startDate, { days: -1 });
			const ending = bars.filter(
				(bar) => bar.state !== "late" && bar.endDate === dayBefore && !lateBars.has(bar),
			);
			const loan = ending.find((bar) => bar.state === "out") ?? ending[0];
			if (loan) lateBars.set(loan, late);
		}

		return lateBars;
	}

	private placedBars(bars: StripBar[]) {
		const lateBars = this.lateBars(bars);
		const joined = new Set(lateBars.values());
		const lines: PlacedBar[][] = [];

		for (const bar of bars) {
			if (joined.has(bar)) continue;

			// A loan and its late days share a line, so the line has to be free for both.
			const late = lateBars.get(bar);
			const parts = (late ? [bar, late] : [bar])
				.map((part) => {
					const column = Math.max(this.columnOf(part.startDate), 0);
					const span = Math.min(this.columnOf(part.endDate) + 1, this.dayCount) - column;

					return {
						bar: part,
						column,
						span,
						continuesBefore: part.startDate < this.startDate || joined.has(part),
						continuesAfter: this.columnOf(part.endDate) >= this.dayCount || lateBars.has(part),
					};
				})
				.filter(({ span }) => span > 0);
			if (parts.length === 0) continue;

			const free = lines.findIndex((placed) =>
				parts.every((part) => placed.every((other) => !this.isOverlapping(part, other))),
			);
			const line = free === -1 ? lines.length : free;
			lines[line] ??= [];
			lines[line].push(
				...parts.map((part) => ({ ...part, line, top: this.topOf(line), meetsPrevious: false })),
			);
		}

		return lines.flatMap((placed) =>
			placed.map((part) => ({
				...part,
				meetsPrevious:
					!part.continuesBefore && placed.some((other) => other.column + other.span === part.column),
			})),
		);
	}

	private isOverlapping(one: DayRun, other: DayRun) {
		return one.column < other.column + other.span && other.column < one.column + one.span;
	}

	private sharedRuns() {
		const requests = this.bars.filter(({ bar }) => bar.state === "asks");
		const runs: DayRun[] = [];

		for (let column = 0; column < this.dayCount; column += 1) {
			const askers = requests.filter((part) => column >= part.column && column < part.column + part.span);
			if (askers.length < 2) continue;

			const run = runs[runs.length - 1];
			if (run && run.column + run.span === column) run.span += 1;
			else runs.push({ column, span: 1 });
		}

		return runs;
	}

	private labelColumn() {
		const taken = new Set(this.notes.map(({ column }) => column));

		for (let column = 0; column <= this.dayCount - NOTE_ROW.LABEL_DAYS; column += 1) {
			const days = Array.from(Array(NOTE_ROW.LABEL_DAYS).keys(), (offset) => column + offset);
			if (!days.some((day) => taken.has(day))) return column;
		}

		return null;
	}

	/** Negative before the first day shown, and `dayCount` or more after the last. */
	private columnOf(date: string) {
		return countCalendarDays({ startDate: this.startDate, endDate: date }) - 1;
	}

	private topOf(line: number) {
		return this.firstLineTop + line * this.lineStep;
	}

	private heightAs(rowLayout: RowLayout) {
		// The notes take a line of their own.
		const lines = this.lineCount + (this.notes.length > 0 ? 1 : 0);

		if (rowLayout === "week") return WEEK_ROW.HEIGHT + Math.max(lines - 1, 0) * WEEK_ROW.LINE_STEP;
		if (this.lineCount === 0) return STRIP_ROW.EMPTY_HEIGHT;
		if (lines === 1) return STRIP_ROW.ONE_LINE_HEIGHT;

		return STRIP_ROW.TWO_LINE_HEIGHT + (lines - 2) * STRIP_ROW.LINE_STEP;
	}
}
