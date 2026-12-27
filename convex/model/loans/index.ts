import type { PaginationOptions, PaginationResult } from "convex/server";
import { LOAN, LOAN_POLICY } from "../../../shared/constants";
import type {
	AdminLoan,
	BorrowedLoan,
	DateRange,
	IncomingLoan,
	LoanParty,
	LoanStatus,
} from "../../../shared/types";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { LOAN_HISTORY, LOAN_TRANSITIONS } from "../../constants";
import { refuse } from "../../lib/errors";
import { limiter } from "../../lib/limiter";
import type { Automation } from "../automation";
import type { Photos } from "../photos";
import type { Actor, ToolOccupancy } from "../types";
import type { Users } from "../users";
import type { Calendar } from "./calendar";
import { LendingRecord } from "./record";
import { LoanViews } from "./views";

// Automation needs "today" and "days overdue" too, so the folder offers its calendar.
export { Calendar } from "./calendar";

/** The loan state machine and every read of loans. */
export class Loans<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly actor: Actor;
	private readonly users: Users<Ctx>;
	private readonly automation: Automation<Ctx>;
	private readonly photos: Photos<Ctx>;
	private readonly calendar: Calendar;

	constructor({
		ctx,
		actor,
		users,
		automation,
		photos,
		calendar,
	}: {
		ctx: Ctx;
		actor?: Actor;
		users: Users<Ctx>;
		automation: Automation<Ctx>;
		photos: Photos<Ctx>;
		calendar: Calendar;
	}) {
		this.ctx = ctx;
		this.actor = actor;
		this.users = users;
		this.automation = automation;
		this.photos = photos;
		this.calendar = calendar;
	}

	async request(
		this: Loans<MutationCtx>,
		{ toolId, startDate, endDate }: DateRange & { toolId: Id<"tools"> },
	): Promise<{ loanId: Id<"loans"> }> {
		const borrowerId = this.signedIn._id;
		const tool = await this.ctx.db.get(toolId);
		if (!tool?.isListed) refuse("NOT_FOUND");
		if (tool.ownerId === borrowerId) refuse("FORBIDDEN");
		this.checkRange({ startDate, endDate });

		const waiting = (await this.borrowedBy(borrowerId)).filter(
			(loan) => loan.status === "requested",
		);
		if (
			waiting.length >= LOAN_POLICY.MAX_OPEN_REQUESTS ||
			waiting.some((loan) => loan.toolId === toolId)
		) {
			refuse("LIMIT_REACHED");
		}
		if (await this.isBooked({ toolId, range: { startDate, endDate } })) {
			refuse("DATES_UNAVAILABLE");
		}
		await limiter.consume(this.ctx, { action: "REQUEST_LOAN", by: borrowerId });

		const loanId = await this.ctx.db.insert("loans", {
			toolId,
			lenderId: tool.ownerId,
			borrowerId,
			startDate,
			endDate,
			status: "requested",
			requestedAt: Date.now(),
		});
		await this.automation.notify({ kind: "loan.requested", loan: await this.find(loanId) });
		return { loanId };
	}

	/** Books the dates and declines every other request that wanted any of them. */
	async approve(this: Loans<MutationCtx>, loanId: Id<"loans">): Promise<null> {
		const loan = await this.authorize({ loanId, as: "lender" });
		// The loser of two racing approvals has just been declined by the winner and
		// must still hear that the dates went, so this comes before the status check.
		if (
			(loan.status === "requested" || loan.status === "declined") &&
			(await this.isBooked({ toolId: loan.toolId, range: loan }))
		) {
			refuse("DATES_UNAVAILABLE");
		}
		this.checkTransition({ loan, to: "approved" });
		// The daily expiry may not have run yet.
		if (loan.startDate < this.calendar.today()) refuse("INVALID_TRANSITION");
		await this.transition({ loan, to: "approved" });

		for (const other of await this.requestedFor(loan.toolId)) {
			if (this.calendar.overlaps({ range: other, with: loan })) {
				await this.transition({ loan: other, to: "declined" });
			}
		}
		return null;
	}

	async decline(this: Loans<MutationCtx>, loanId: Id<"loans">): Promise<null> {
		const loan = await this.authorize({ loanId, as: "lender" });
		await this.transition({ loan, to: "declined" });
		return null;
	}

	async cancel(this: Loans<MutationCtx>, loanId: Id<"loans">): Promise<null> {
		const loan = await this.authorize({ loanId, as: "borrower" });
		if (!this.isCancellable(loan)) refuse("INVALID_TRANSITION");
		await this.transition({ loan, to: "cancelled" });
		return null;
	}

	async markReturned(this: Loans<MutationCtx>, loanId: Id<"loans">): Promise<null> {
		const loan = await this.authorize({ loanId, as: "lender" });
		await this.transition({ loan, to: "returned" });
		return null;
	}

	/** The signed-in user's loans as borrower. */
	async mine(): Promise<BorrowedLoan[]> {
		const loans = this.arrange(await this.borrowedBy(this.signedIn._id));
		const views = this.makeViews();
		return await Promise.all(
			loans.map(async (loan) => {
				const [view, lender] = await Promise.all([views.loan(loan), views.user(loan.lenderId)]);
				return {
					...view,
					lender: {
						...this.users.lender(lender),
						email: this.contactEmail({ loan, user: lender }),
					},
					canCancel: this.isCancellable(loan),
				};
			}),
		);
	}

	/** The signed-in user's loans as lender. */
	async incoming(): Promise<IncomingLoan[]> {
		const lent = await this.lentBy(this.signedIn._id);
		// Counted before `arrange` drops the older closed loans.
		const record = new LendingRecord({ loans: lent, calendar: this.calendar });
		const views = this.makeViews();
		return await Promise.all(
			this.arrange(lent).map(async (loan) => {
				const [view, borrower] = await Promise.all([
					views.loan(loan),
					views.user(loan.borrowerId),
				]);
				return {
					...view,
					tool: { ...view.tool, timesLent: record.timesLent(loan.toolId) },
					borrower: {
						...this.users.neighbor(borrower),
						email: this.contactEmail({ loan, user: borrower }),
						history: record.history(loan.borrowerId),
						currentLoanIds: record.currentLoanIds(loan.borrowerId),
					},
				};
			}),
		);
	}

	/** Every loan with both addresses. Only an admin function may call it. */
	async all(paginationOpts: PaginationOptions): Promise<PaginationResult<AdminLoan>> {
		const result = await this.ctx.db.query("loans").order("desc").paginate(paginationOpts);
		return { ...result, page: await this.adminViews(result.page) };
	}

	/**
	 * The requests and the approved loans on one tool, by start date, with both addresses.
	 * Only an admin function may call it.
	 */
	async openOn(toolId: Id<"tools">): Promise<AdminLoan[]> {
		const [requested, approved] = await Promise.all([
			this.requestedFor(toolId),
			this.approvedFor(toolId),
		]);
		return await this.adminViews(
			[...requested, ...approved].sort((first, second) =>
				first.startDate.localeCompare(second.startDate),
			),
		);
	}

	async expireUnanswered(this: Loans<MutationCtx>): Promise<null> {
		const today = this.calendar.today();
		// A range holds at most MAX_RANGE_DAYS counting both ends, so one that started
		// before today ends before today + MAX_RANGE_DAYS - 1.
		const endBound = this.calendar.addDays(today, LOAN_POLICY.MAX_RANGE_DAYS - 1);
		const candidates = await this.ctx.db
			.query("loans")
			.withIndex("by_status_and_endDate", (q) =>
				q.eq("status", "requested").lt("endDate", endBound),
			)
			.collect();
		for (const loan of candidates) {
			if (loan.startDate < today) await this.transition({ loan, to: "expired" });
		}
		return null;
	}

	async occupancy(toolId: Id<"tools">): Promise<ToolOccupancy> {
		const approved = await this.approvedFor(toolId);
		const out = approved.filter((loan) => this.calendar.isOut(loan));
		// An overdue loan's borrower still has the tool past the end date, so no day can be promised.
		const isLate = out.some((loan) => this.calendar.isOverdue(loan));
		return {
			isOnLoan: out.length > 0,
			// With none overdue, at most one loan is out, because approval refuses days
			// that another approved loan holds.
			dueDate: isLate ? null : (out[0]?.endDate ?? null),
			hasApprovedLoan: approved.length > 0,
			bookedRanges: approved
				.map((loan) => this.calendar.occupied(loan))
				.sort((first, second) => first.startDate.localeCompare(second.startDate)),
		};
	}

	/**
	 * The days of a free-tool search that have not passed. Days before today are dropped so an open
	 * page that lags midnight does not fail; a range that is already over gives null.
	 */
	freeSearchRange({ startDate, endDate }: DateRange): DateRange | null {
		if (!this.calendar.isValid(startDate) || !this.calendar.isValid(endDate) || endDate < startDate) {
			refuse("INVALID_INPUT");
		}
		const today = this.calendar.today();
		if (endDate < today) return null;

		const remaining = { startDate: startDate < today ? today : startDate, endDate };
		this.checkRange(remaining);
		return remaining;
	}

	/**
	 * Tools held on any day of `range`, which starts today or later. Uses one range of
	 * `by_status_and_endDate` instead of one read per tool; when `range` starts today, overdue
	 * approved loans hold today too, so every approved loan is read.
	 */
	async heldTools(range: DateRange): Promise<Set<Id<"tools">>> {
		const today = this.calendar.today();
		const approved = await this.ctx.db
			.query("loans")
			.withIndex("by_status_and_endDate", (q) =>
				range.startDate === today
					? q.eq("status", "approved")
					: q.eq("status", "approved").gte("endDate", range.startDate),
			)
			.collect();
		return new Set(
			approved
				.filter((loan) =>
					this.calendar.overlaps({ range, with: this.calendar.occupied(loan) }),
				)
				.map((loan) => loan.toolId),
		);
	}

	async declineOpenRequests(this: Loans<MutationCtx>, toolId: Id<"tools">): Promise<void> {
		for (const loan of await this.requestedFor(toolId)) {
			await this.transition({ loan, to: "declined" });
		}
	}

	/** The only place a loan changes status. The notification commits with the change. */
	private async transition(
		this: Loans<MutationCtx>,
		{ loan, to }: { loan: Doc<"loans">; to: Exclude<LoanStatus, "requested"> },
	): Promise<void> {
		this.checkTransition({ loan, to });
		const changes: Pick<Doc<"loans">, "status" | "decidedAt" | "returnedAt"> = { status: to };
		if (to === "approved" || to === "declined") changes.decidedAt = Date.now();
		if (to === "returned") changes.returnedAt = Date.now();
		await this.ctx.db.patch(loan._id, changes);
		await this.automation.notify({ kind: `loan.${to}`, loan: { ...loan, ...changes } });
	}

	private checkTransition({ loan, to }: { loan: Doc<"loans">; to: LoanStatus }): void {
		if (!LOAN_TRANSITIONS[loan.status].includes(to)) refuse("INVALID_TRANSITION");
	}

	/**
	 * Loads a loan the signed-in user may act on in that role. The party check comes
	 * first, so a stranger learns nothing about the loan, its status included.
	 */
	private async authorize({
		loanId,
		as,
	}: {
		loanId: Id<"loans">;
		as: LoanParty;
	}): Promise<Doc<"loans">> {
		const { _id: actorId, role } = this.signedIn;
		const loan = await this.find(loanId);
		if (loan.lenderId !== actorId && loan.borrowerId !== actorId) {
			// An admin may view every loan, so hiding its existence from one is pointless.
			refuse(role === "admin" ? "FORBIDDEN" : "NOT_FOUND");
		}
		if ((as === "lender" ? loan.lenderId : loan.borrowerId) !== actorId) refuse("FORBIDDEN");
		return loan;
	}

	private async find(loanId: Id<"loans">): Promise<Doc<"loans">> {
		const loan = await this.ctx.db.get(loanId);
		if (!loan) refuse("NOT_FOUND");
		return loan;
	}

	private checkRange({ startDate, endDate }: DateRange): void {
		if (!this.calendar.isValid(startDate) || !this.calendar.isValid(endDate)) {
			refuse("INVALID_INPUT");
		}
		const leadDays = this.calendar.daysBetween({ from: this.calendar.today(), to: startDate });
		const rangeDays = this.calendar.daysBetween({ from: startDate, to: endDate }) + 1;
		if (
			leadDays < 0 ||
			leadDays > LOAN_POLICY.MAX_LEAD_DAYS ||
			rangeDays < 1 ||
			rangeDays > LOAN_POLICY.MAX_RANGE_DAYS
		) {
			refuse("INVALID_INPUT");
		}
	}

	private async isBooked({
		toolId,
		range,
	}: {
		toolId: Id<"tools">;
		range: DateRange;
	}): Promise<boolean> {
		const { bookedRanges } = await this.occupancy(toolId);
		return bookedRanges.some((booked) => this.calendar.overlaps({ range, with: booked }));
	}

	private isCancellable(loan: Doc<"loans">): boolean {
		return (
			loan.status === "requested" || (loan.status === "approved" && !this.calendar.isOut(loan))
		);
	}

	private contactEmail({ loan, user }: { loan: Doc<"loans">; user: Doc<"users"> }): string | null {
		return loan.status === "approved" ? user.email : null;
	}

	private async requestedFor(toolId: Id<"tools">): Promise<Doc<"loans">[]> {
		return await this.ctx.db
			.query("loans")
			.withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "requested"))
			.collect();
	}

	private async approvedFor(toolId: Id<"tools">): Promise<Doc<"loans">[]> {
		return await this.ctx.db
			.query("loans")
			.withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "approved"))
			.collect();
	}

	private async borrowedBy(borrowerId: Id<"users">): Promise<Doc<"loans">[]> {
		return await this.ctx.db
			.query("loans")
			.withIndex("by_borrower", (q) => q.eq("borrowerId", borrowerId))
			.collect();
	}

	/**
	 * Every open and every returned loan, and enough of each other closed status for `arrange`
	 * to cut from. The lender's record is counted from every returned loan, so that range is read
	 * whole and grows by one row per return. It is one `by_lender_and_status` range of this
	 * lender's own rows, and a query may scan 32,000 documents in all, far more than one
	 * neighbor lends.
	 */
	private async lentBy(lenderId: Id<"users">): Promise<Doc<"loans">[]> {
		const byStatus = await Promise.all(
			LOAN.STATUSES.map((status) => {
				const loans = this.ctx.db
					.query("loans")
					.withIndex("by_lender_and_status", (q) =>
						q.eq("lenderId", lenderId).eq("status", status),
					)
					.order("desc");
				const isReadWhole = status === "returned" || this.isOpen(status);
				return isReadWhole ? loans.collect() : loans.take(LOAN_HISTORY.CLOSED_LOANS);
			}),
		);
		return byStatus.flat();
	}

	/** Open loans first, then the newest closed ones. No cap ever hides an open loan. */
	private arrange(loans: Doc<"loans">[]): Doc<"loans">[] {
		const newest = [...loans].sort((first, second) => second.requestedAt - first.requestedAt);
		return [
			...newest.filter((loan) => this.isOpen(loan.status)),
			...newest
				.filter((loan) => !this.isOpen(loan.status))
				.slice(0, LOAN_HISTORY.CLOSED_LOANS),
		];
	}

	/** A loan is open while it can still change. */
	private isOpen(status: LoanStatus): boolean {
		return LOAN_TRANSITIONS[status].length > 0;
	}

	private async adminViews(loans: Doc<"loans">[]): Promise<AdminLoan[]> {
		const views = this.makeViews();
		return await Promise.all(
			loans.map(async (loan) => {
				const [view, lender, borrower] = await Promise.all([
					views.loan(loan),
					views.user(loan.lenderId),
					views.user(loan.borrowerId),
				]);
				return {
					...view,
					lender: { ...this.users.lender(lender), email: lender.email },
					borrower: { ...this.users.neighbor(borrower), email: borrower.email },
				};
			}),
		);
	}

	private makeViews(): LoanViews {
		return new LoanViews({
			ctx: this.ctx,
			users: this.users,
			automation: this.automation,
			photos: this.photos,
			calendar: this.calendar,
		});
	}

	private get signedIn(): Doc<"users"> {
		if (!this.actor) refuse("UNAUTHENTICATED");
		return this.actor;
	}
}
