import { REMINDER_POLICY } from "../../../shared/constants";
import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import type { Calendar } from "../loans";
import type { Outbox } from "./outbox";

/** Decides which loans get a reminder today and names each one with its key. */
export class Reminders<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly calendar: Calendar;
	private readonly outbox: Outbox<Ctx>;

	constructor({ ctx, calendar, outbox }: { ctx: Ctx; calendar: Calendar; outbox: Outbox<Ctx> }) {
		this.ctx = ctx;
		this.calendar = calendar;
		this.outbox = outbox;
	}

	/** Every overdue loan the policy allows a reminder for today. */
	async due(): Promise<{ key: string; loan: Doc<"loans"> }[]> {
		const today = this.calendar.today();
		const overdue = await this.ctx.db
			.query("loans")
			.withIndex("by_status_and_endDate", (range) =>
				range.eq("status", "approved").lt("endDate", today),
			)
			.collect();
		const due: { key: string; loan: Doc<"loans"> }[] = [];
		for (const loan of overdue) {
			if (await this.permits(loan, today)) {
				due.push({ key: this.key({ loanId: loan._id, date: today }), loan });
			}
		}
		return due;
	}

	/**
	 * The loan a key may be claimed for right now, or null when the key is not a
	 * reminder for today or the policy no longer allows it.
	 */
	async eligible(key: string): Promise<Doc<"loans"> | null> {
		const parsed = this.parse(key);
		const today = this.calendar.today();
		if (!parsed || parsed.date !== today) return null;
		const loan = await this.ctx.db.get(parsed.loanId);
		if (!loan || !this.calendar.isOverdue(loan)) return null;
		return (await this.permits(loan, today)) ? loan : null;
	}

	/**
	 * Failed and dead reminders are proof nothing arrived, so they neither count
	 * nor block. A claimed one does both, because it may yet turn out sent.
	 */
	private async permits(loan: Doc<"loans">, today: string): Promise<boolean> {
		const history = await this.outbox.forLoan(loan._id);
		const counted = history.filter(
			({ kind, status }) =>
				kind === "loan.overdue" &&
				(status === "claimed" || status === "sent" || status === "unconfirmed"),
		);
		if (counted.length >= REMINDER_POLICY.MAX_REMINDERS) return false;
		return counted.every((reminder) => {
			const date = this.parse(reminder.key)?.date ?? today;
			return (
				this.calendar.daysBetween({ from: date, to: today }) >= REMINDER_POLICY.INTERVAL_DAYS
			);
		});
	}

	private key({ loanId, date }: { loanId: Id<"loans">; date: string }): string {
		return `reminder:${loanId}:${date}`;
	}

	private parse(key: string): { loanId: Id<"loans">; date: string } | null {
		const [prefix, id, date, ...rest] = key.split(":");
		if (prefix !== "reminder" || !id || !date || rest.length > 0) return null;
		const loanId = this.ctx.db.normalizeId("loans", id);
		// Only the canonical spelling, so one loan and day can never have two keys.
		if (loanId !== id || !this.calendar.isValid(date)) return null;
		return { loanId, date };
	}
}
