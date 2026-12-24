import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import type { Calendar, Loans } from "../loans";

/**
 * The community's date, stored so that queries have something to subscribe to.
 * Nothing takes today's date from the row, which can lag the calendar.
 */
export class CommunityDay<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly calendar: Calendar;
	private readonly loans: Loans<Ctx>;

	constructor({ ctx, calendar, loans }: { ctx: Ctx; calendar: Calendar; loans: Loans<Ctx> }) {
		this.ctx = ctx;
		this.calendar = calendar;
		this.loans = loans;
	}

	/**
	 * Reads the row and drops it. The read is the point: it puts the row in the
	 * query's read set, so the next write runs the query again. An empty table
	 * counts, so the first insert does too.
	 */
	async follow(): Promise<void> {
		await this.row();
	}

	/**
	 * Moves the row to today and does what falls due when a day ends. One
	 * transaction, so a failed expiry leaves the row behind for the next check.
	 */
	async advance(this: CommunityDay<MutationCtx>): Promise<null> {
		const date = this.calendar.today();
		const row = await this.row();
		if (row?.date === date) return null;
		if (row) await this.ctx.db.patch(row._id, { date });
		else await this.ctx.db.insert("communityDay", { date });
		return this.loans.expireUnanswered();
	}

	private row(): Promise<Doc<"communityDay"> | null> {
		return this.ctx.db.query("communityDay").unique();
	}
}
