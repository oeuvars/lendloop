import type { DateRange } from "../../../shared/types";
import type { Doc } from "../../_generated/dataModel";
import { DURATION } from "../../constants";

/**
 * Rules over `YYYY-MM-DD` dates. Arithmetic runs on UTC midnights, so a daylight
 * saving change in the community zone cannot shift a date.
 */
export class Calendar {
	private readonly timeZone: string;

	constructor({ timeZone }: { timeZone: string }) {
		this.timeZone = timeZone;
	}

	/** The current date in the community time zone. */
	today(): string {
		return this.dateOf(Date.now());
	}

	dateOf(timestamp: number): string {
		const { year, month, day } = Object.fromEntries(
			this.communityParts(timestamp).map((part) => [part.type, part.value]),
		);
		return `${year}-${month}-${day}`;
	}

	/** True only for a real day, so `2027-02-30` is refused. */
	isValid(date: string): boolean {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
		const midnight = this.midnight(date);
		return !Number.isNaN(midnight) && this.utcDate(midnight) === date;
	}

	addDays(date: string, days: number): string {
		const shifted = new Date(this.midnight(date));
		shifted.setUTCDate(shifted.getUTCDate() + days);
		return this.utcDate(shifted.getTime());
	}

	daysBetween({ from, to }: { from: string; to: string }): number {
		return (this.midnight(to) - this.midnight(from)) / DURATION.DAY_MS;
	}

	/** Both ends are inclusive, so ending and starting on the same day overlaps. */
	overlaps({ range, with: other }: { range: DateRange; with: DateRange }): boolean {
		return range.startDate <= other.endDate && other.startDate <= range.endDate;
	}

	/** The days an approved, unreturned loan holds its tool. An overdue one holds every day up to today. */
	occupied({ startDate, endDate }: DateRange): DateRange {
		const today = this.today();
		return { startDate, endDate: endDate > today ? endDate : today };
	}

	isOverdue({ status, endDate }: Pick<Doc<"loans">, "status" | "endDate">): boolean {
		return status === "approved" && endDate < this.today();
	}

	daysOverdue(loan: Pick<Doc<"loans">, "status" | "endDate">): number {
		return this.isOverdue(loan) ? this.daysBetween({ from: loan.endDate, to: this.today() }) : 0;
	}

	/** The only place that asks the runtime about a named time zone. */
	private communityParts(timestamp: number): Intl.DateTimeFormatPart[] {
		return new Intl.DateTimeFormat("en-US", {
			timeZone: this.timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).formatToParts(timestamp);
	}

	private midnight(date: string): number {
		return Date.parse(`${date}T00:00:00Z`);
	}

	private utcDate(timestamp: number): string {
		return new Date(timestamp).toISOString().slice(0, 10);
	}
}
