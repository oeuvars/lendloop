import { AUTOMATION_HEALTH, NOTIFICATION } from "../../../shared/constants";
import type { NotificationCount, NotificationKind, NotificationStatus } from "../../../shared/types";
import { internal } from "../../_generated/api";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { DISPATCH_POLICY, NOTIFICATION_ROUTING } from "../../constants";
import { logAutomation } from "../../lib/log";
import { redact } from "./redact";
import type {
	ClaimRefusal,
	DispatchOutcome,
	DispatchReservation,
	MessageDraft,
	ResultRequest,
} from "./types";

/**
 * Owner of the notifications table and of every change to a row's status.
 *
 * The rule all of it keeps: a key is sent at most once. A row can be claimed
 * again only after `failed`, and a row becomes `failed` only on a report from
 * the execution holding it that nothing was sent.
 */
export class Outbox<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;

	constructor({ ctx }: { ctx: Ctx }) {
		this.ctx = ctx;
	}

	async find(key: string): Promise<Doc<"notifications"> | null> {
		return this.ctx.db
			.query("notifications")
			.withIndex("by_key", (range) => range.eq("key", key))
			.unique();
	}

	/** Oldest first. */
	async forLoan(loanId: Id<"loans">): Promise<Doc<"notifications">[]> {
		return this.ctx.db
			.query("notifications")
			.withIndex("by_loan", (range) => range.eq("loanId", loanId))
			.collect();
	}

	/** Why this row cannot be claimed, or null when it can. */
	refusal({ status }: Doc<"notifications">): Exclude<ClaimRefusal, "stale"> | null {
		if (this.isOpen(status)) return null;
		return status === "claimed" ? "in-flight" : status;
	}

	async draft({
		key,
		kind,
		loan,
		occurredAt,
	}: {
		key: string;
		kind: NotificationKind;
		loan: Doc<"loans">;
		occurredAt: number;
	}): Promise<MessageDraft> {
		const party = NOTIFICATION_ROUTING.RECIPIENT[kind];
		const recipient = await this.ctx.db.get(party === "lender" ? loan.lenderId : loan.borrowerId);
		const tool = await this.ctx.db.get(loan.toolId);
		if (!recipient || !tool) throw new Error(`Loan ${loan._id} points at a missing row`);
		return {
			key,
			kind,
			occurredAt: new Date(occurredAt).toISOString(),
			recipient: { firstName: recipient.firstName, email: recipient.email },
			tool: { name: tool.name },
			loan: { startDate: loan.startDate, endDate: loan.endDate },
			path: `${NOTIFICATION_ROUTING.PATH[party]}/${loan._id}`,
		};
	}

	/** Writes a loan event in the caller's transaction and schedules its first push. */
	async enqueue(
		this: Outbox<MutationCtx>,
		{
			kind,
			loanId,
			recipientId,
		}: { kind: NotificationKind; loanId: Id<"loans">; recipientId: Id<"users"> },
	): Promise<void> {
		const notificationId = await this.ctx.db.insert("notifications", {
			key: "",
			kind,
			loanId,
			recipientId,
			status: "queued",
			attempts: 0,
			nextAttemptAt: Date.now(),
		});
		// The key holds the row's own id, which exists only after the insert.
		await this.ctx.db.patch(notificationId, { key: `event:${notificationId}` });
		await this.ctx.scheduler.runAfter(0, internal.automation.dispatch, { notificationId });
	}

	/**
	 * The only gate to a send to n8n. The attempt is counted in the same
	 * transaction that checks it is due, so of two callers only one posts.
	 */
	async reserve(
		this: Outbox<MutationCtx>,
		notificationId: Id<"notifications">,
	): Promise<DispatchReservation | null> {
		const row = await this.ctx.db.get(notificationId);
		const now = Date.now();
		if (
			!row ||
			row.kind === "loan.overdue" ||
			!this.isOpen(row.status) ||
			row.nextAttemptAt === undefined ||
			row.nextAttemptAt > now
		) {
			return null;
		}
		if (row.attempts >= DISPATCH_POLICY.MAX_ATTEMPTS) {
			await this.ctx.db.patch(row._id, { status: "dead", nextAttemptAt: undefined });
			logAutomation({ event: "dispatch", notificationId, status: "dead", code: "exhausted" });
			return null;
		}
		const loan = await this.ctx.db.get(row.loanId);
		if (!loan) throw new Error(`Notification ${row._id} points at a missing loan`);
		const draft = await this.draft({
			key: row.key,
			kind: row.kind,
			loan,
			occurredAt: row._creationTime,
		});
		const attempt = row.attempts + 1;
		await this.ctx.db.patch(row._id, {
			attempts: attempt,
			nextAttemptAt: now + this.backoff(attempt),
		});
		return { attempt, draft };
	}

	async settleDispatch(
		this: Outbox<MutationCtx>,
		{
			notificationId,
			attempt,
			outcome,
		}: { notificationId: Id<"notifications">; attempt: number; outcome: DispatchOutcome },
	): Promise<void> {
		const row = await this.ctx.db.get(notificationId);
		// A claim or a later attempt has moved the row on, and this report is old news.
		if (!row || row.attempts !== attempt || !this.isOpen(row.status)) return;
		let status: NotificationStatus = row.status;
		if (outcome.status === "accepted") {
			// A failed row stays failed. The lifecycle has no edge back.
			if (status === "queued") {
				status = "dispatched";
				await this.ctx.db.patch(row._id, { status });
			}
		} else {
			const lastError = redact(outcome.reason);
			if (outcome.status === "rejected" || attempt >= DISPATCH_POLICY.MAX_ATTEMPTS) {
				status = "dead";
				await this.ctx.db.patch(row._id, { status, lastError, nextAttemptAt: undefined });
			} else {
				await this.ctx.db.patch(row._id, { lastError });
				await this.ctx.scheduler.runAt(
					row.nextAttemptAt ?? Date.now() + this.backoff(attempt),
					internal.automation.dispatch,
					{ notificationId },
				);
			}
		}
		logAutomation({ event: "dispatch", notificationId, attempt, status, code: outcome.status });
	}

	/** Hands a row that `refusal` cleared to one n8n execution. */
	async claim(
		this: Outbox<MutationCtx>,
		{ notificationId, executionId }: { notificationId: Id<"notifications">; executionId: string },
	): Promise<void> {
		await this.ctx.db.patch(notificationId, {
			status: "claimed",
			claimedAt: Date.now(),
			claimedBy: executionId,
			nextAttemptAt: undefined,
		});
	}

	/** A reminder has no row until n8n claims its key. */
	async insertClaimed(
		this: Outbox<MutationCtx>,
		{
			key,
			loanId,
			recipientId,
			executionId,
		}: { key: string; loanId: Id<"loans">; recipientId: Id<"users">; executionId: string },
	): Promise<void> {
		await this.ctx.db.insert("notifications", {
			key,
			kind: "loan.overdue",
			loanId,
			recipientId,
			status: "claimed",
			attempts: 0,
			claimedAt: Date.now(),
			claimedBy: executionId,
		});
	}

	/**
	 * Applies what an execution reports about its own send. Returns the status the
	 * row ends in.
	 */
	async settle(
		this: Outbox<MutationCtx>,
		row: Doc<"notifications">,
		{ executionId, outcome, channel, error }: Omit<ResultRequest, "key">,
	): Promise<NotificationStatus> {
		// A repeat from an execution that lost the row must not undo a later claim.
		if (row.claimedBy !== executionId) return row.status;
		if (row.status !== "claimed" && row.status !== "unconfirmed") return row.status;
		const lastError = error === undefined ? undefined : redact(error);
		if (outcome === "sent") {
			await this.ctx.db.patch(row._id, {
				status: "sent",
				sentAt: Date.now(),
				channel,
				claimedAt: undefined,
				lastError: undefined,
			});
			return "sent";
		}
		if (outcome === "failed") return this.fail(row, { channel, lastError });
		if (row.status === "unconfirmed") return row.status;
		await this.ctx.db.patch(row._id, {
			status: "unconfirmed",
			channel,
			claimedAt: undefined,
			lastError,
		});
		return "unconfirmed";
	}

	/**
	 * Settles what a crashed execution still holds, and returns how many rows moved.
	 * Only `claimed` rows move. n8n reuses execution ids after a wipe and the report
	 * names no key, so a new run could otherwise release an `unconfirmed` row that
	 * an older run with its id had sent. A late result names the key and still
	 * settles such a row.
	 */
	async abandon(
		this: Outbox<MutationCtx>,
		{ executionId, hasReachedSend }: { executionId: string; hasReachedSend: boolean },
	): Promise<number> {
		const held = await this.ctx.db
			.query("notifications")
			.withIndex("by_claimedBy", (range) => range.eq("claimedBy", executionId))
			.collect();
		const claimed = held.filter((row) => row.status === "claimed");
		for (const row of claimed) {
			if (hasReachedSend) {
				await this.ctx.db.patch(row._id, {
					status: "unconfirmed",
					claimedAt: undefined,
					lastError: "The n8n execution failed at or after the send",
				});
			} else {
				await this.fail(row, { lastError: "The n8n execution failed before the send" });
			}
		}
		return claimed.length;
	}

	/** Pushes due events again and gives up waiting on claims that never reported. */
	async sweep(this: Outbox<MutationCtx>): Promise<void> {
		const now = Date.now();
		for (const status of ["queued", "dispatched", "failed"] as const) {
			const due = await this.ctx.db
				.query("notifications")
				.withIndex("by_status_and_nextAttemptAt", (range) =>
					// Rows with no time sort before every number, so the lower bound drops them.
					range.eq("status", status).gt("nextAttemptAt", 0).lte("nextAttemptAt", now),
				)
				.take(DISPATCH_POLICY.SWEEP_BATCH_SIZE);
			for (const row of due) {
				await this.ctx.scheduler.runAfter(0, internal.automation.dispatch, {
					notificationId: row._id,
				});
			}
		}
		const silent = await this.ctx.db
			.query("notifications")
			.withIndex("by_status_and_nextAttemptAt", (range) => range.eq("status", "claimed"))
			.filter((filter) =>
				filter.lte(filter.field("claimedAt"), now - DISPATCH_POLICY.CLAIM_TIMEOUT_MS),
			)
			.take(DISPATCH_POLICY.SWEEP_BATCH_SIZE);
		for (const row of silent) {
			await this.ctx.db.patch(row._id, { status: "unconfirmed", claimedAt: undefined });
			logAutomation({
				event: "sweep",
				notificationId: row._id,
				status: "unconfirmed",
				code: "claim-timeout",
			});
		}
	}

	async counts(): Promise<NotificationCount[]> {
		return Promise.all(
			NOTIFICATION.STATUSES.map(async (status) => {
				const rows = await this.ctx.db
					.query("notifications")
					.withIndex("by_status_and_nextAttemptAt", (range) => range.eq("status", status))
					.take(AUTOMATION_HEALTH.COUNT_CAP + 1);
				return {
					status,
					count: Math.min(rows.length, AUTOMATION_HEALTH.COUNT_CAP),
					isCapped: rows.length > AUTOMATION_HEALTH.COUNT_CAP,
				};
			}),
		);
	}

	/** The one way into `failed`: the attempt is known not to have sent. */
	private async fail(
		this: Outbox<MutationCtx>,
		row: Doc<"notifications">,
		{ channel, lastError }: { channel?: string; lastError: string | undefined },
	): Promise<"failed" | "dead"> {
		const isReminder = row.kind === "loan.overdue";
		const status =
			!isReminder && row.attempts >= DISPATCH_POLICY.MAX_ATTEMPTS ? "dead" : "failed";
		// A reminder is offered again by the next daily run, never pushed from here.
		const nextAttemptAt =
			isReminder || status === "dead" ? undefined : Date.now() + this.backoff(row.attempts);
		await this.ctx.db.patch(row._id, {
			status,
			nextAttemptAt,
			claimedAt: undefined,
			lastError,
			...(channel === undefined ? {} : { channel }),
		});
		if (nextAttemptAt !== undefined) {
			await this.ctx.scheduler.runAt(nextAttemptAt, internal.automation.dispatch, {
				notificationId: row._id,
			});
		}
		return status;
	}

	/** Statuses in which nothing has been sent and nothing is being sent. */
	private isOpen(status: NotificationStatus): status is "queued" | "dispatched" | "failed" {
		return status === "queued" || status === "dispatched" || status === "failed";
	}

	/** The wait after the given attempt. The last step repeats. */
	private backoff(attempt: number): number {
		const step = Math.min(Math.max(attempt, 1), DISPATCH_POLICY.BACKOFF_MS.length);
		return DISPATCH_POLICY.BACKOFF_MS[step - 1];
	}
}
