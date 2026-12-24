import type {
	AutomationHealth,
	LoanActivity,
	NotificationKind,
} from "../../../shared/types";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { NOTIFICATION_ROUTING, SCHEDULED_WORKFLOWS } from "../../constants";
import { logAutomation } from "../../lib/log";
import type { Calendar } from "../loans";
import { Monitor } from "./monitor";
import { Outbox } from "./outbox";
import { Reminders } from "./reminders";
import type {
	ClaimRefusal,
	ClaimRequest,
	ClaimResponse,
	DispatchOutcome,
	DispatchReservation,
	FailureReport,
	ReminderDraft,
	ResultRequest,
	SettleResult,
} from "./types";

// The root builds the action side too, so the folder offers its Gateway.
export { Gateway } from "./gateway";

/** The database side of notifications: the outbox, the reminder policy, and health. */
export class Automation<Ctx extends QueryCtx = QueryCtx> {
	private readonly calendar: Calendar;
	private readonly outbox: Outbox<Ctx>;
	private readonly reminders: Reminders<Ctx>;
	private readonly monitor: Monitor<Ctx>;

	constructor({ ctx, calendar }: { ctx: Ctx; calendar: Calendar }) {
		this.calendar = calendar;
		this.outbox = new Outbox({ ctx });
		this.reminders = new Reminders({ ctx, calendar, outbox: this.outbox });
		this.monitor = new Monitor({ ctx });
	}

	/** Queues the message about a loan event, in the transaction that caused it. */
	async notify(
		this: Automation<MutationCtx>,
		{ kind, loan }: { kind: NotificationKind; loan: Doc<"loans"> },
	): Promise<void> {
		const party = NOTIFICATION_ROUTING.RECIPIENT[kind];
		await this.outbox.enqueue({
			kind,
			loanId: loan._id,
			recipientId: party === "lender" ? loan.lenderId : loan.borrowerId,
		});
	}

	/** Oldest first. */
	async activity(loan: Doc<"loans">): Promise<LoanActivity[]> {
		const rows = await this.outbox.forLoan(loan._id);
		return rows.map((row) => ({
			notificationId: row._id,
			kind: row.kind,
			status: row.status,
			recipient: row.recipientId === loan.lenderId ? "lender" : "borrower",
			createdAt: row._creationTime,
			sentAt: row.sentAt ?? null,
		}));
	}

	async beginDispatch(
		this: Automation<MutationCtx>,
		notificationId: Id<"notifications">,
	): Promise<DispatchReservation | null> {
		return this.outbox.reserve(notificationId);
	}

	async settleDispatch(
		this: Automation<MutationCtx>,
		report: {
			notificationId: Id<"notifications">;
			attempt: number;
			outcome: DispatchOutcome;
		},
	): Promise<null> {
		await this.outbox.settleDispatch(report);
		return null;
	}

	async sweep(this: Automation<MutationCtx>): Promise<null> {
		await this.outbox.sweep();
		return null;
	}

	/** The reminders due today. Being asked is the heartbeat of the daily workflow. */
	async overdue(this: Automation<MutationCtx>): Promise<ReminderDraft[]> {
		await this.monitor.beat(SCHEDULED_WORKFLOWS.OVERDUE_REMINDERS);
		const due = await this.reminders.due();
		const now = Date.now();
		return Promise.all(
			due.map(async ({ key, loan }) => {
				const draft = await this.outbox.draft({
					key,
					kind: "loan.overdue",
					loan,
					occurredAt: now,
				});
				return {
					...draft,
					loan: { ...draft.loan, daysOverdue: this.calendar.daysOverdue(loan) },
				};
			}),
		);
	}

	/** Hands a key to one n8n execution, which may then send it once. */
	async claim(
		this: Automation<MutationCtx>,
		{ key, executionId }: ClaimRequest,
	): Promise<ClaimResponse> {
		const refusal = await this.take({ key, executionId });
		logAutomation({ event: "claim", key, executionId, code: refusal ?? "claimed" });
		return refusal ? { claimed: false, reason: refusal } : { claimed: true };
	}

	async settle(
		this: Automation<MutationCtx>,
		{ key, ...report }: ResultRequest,
	): Promise<SettleResult> {
		const { executionId, outcome } = report;
		const row = await this.outbox.find(key);
		if (!row) {
			logAutomation({ event: "result", key, executionId, code: "unknown-key" });
			return "unknown-key";
		}
		const status = await this.outbox.settle(row, report);
		logAutomation({ event: "result", key, executionId, status, code: outcome });
		return "settled";
	}

	async reportFailure(this: Automation<MutationCtx>, report: FailureReport): Promise<null> {
		const { executionId, hasReachedSend } = report;
		await this.monitor.record(report);
		const moved = await this.outbox.abandon({ executionId, hasReachedSend });
		logAutomation({
			event: "failure-report",
			executionId,
			code: hasReachedSend ? "reached-send" : "before-send",
			count: moved,
		});
		return null;
	}

	async health(): Promise<AutomationHealth> {
		return {
			counts: await this.outbox.counts(),
			failures: await this.monitor.failures(),
			heartbeats: await this.monitor.heartbeats(),
		};
	}

	/** Claims the key, or says why not. */
	private async take(
		this: Automation<MutationCtx>,
		{ key, executionId }: ClaimRequest,
	): Promise<ClaimRefusal | null> {
		const row = await this.outbox.find(key);
		if (row) {
			const refusal = this.outbox.refusal(row);
			if (refusal) return refusal;
			// A loan event is claimable as it stands. A reminder has to still be wanted.
			if (row.kind !== "loan.overdue" || (await this.reminders.eligible(key))) {
				await this.outbox.claim({ notificationId: row._id, executionId });
				return null;
			}
			return "stale";
		}
		const loan = await this.reminders.eligible(key);
		if (!loan) return "stale";
		await this.outbox.insertClaimed({
			key,
			loanId: loan._id,
			recipientId: loan.borrowerId,
			executionId,
		});
		return null;
	}
}
