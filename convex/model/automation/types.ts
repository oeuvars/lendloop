import type { Infer } from "convex/values";
import type { NotificationKind } from "../../../shared/types";
import type { claimRequest, dispatchOutcome, failureRequest, resultRequest } from "./validators";

export type ClaimRequest = Infer<typeof claimRequest>;
export type ResultRequest = Infer<typeof resultRequest>;
export type FailureReport = Infer<typeof failureRequest>;
export type DispatchOutcome = Infer<typeof dispatchOutcome>;

/** Why a key was not handed out. */
export type ClaimRefusal = "in-flight" | "sent" | "unconfirmed" | "dead" | "stale";

export type ClaimResponse = { claimed: true } | { claimed: false; reason: ClaimRefusal };

export type SettleResult = "settled" | "unknown-key";

/** A message before the Gateway stamps its sending time and builds its link. */
export interface MessageDraft {
	key: string;
	kind: NotificationKind;
	/** ISO 8601, UTC. */
	occurredAt: string;
	recipient: { firstName: string; email: string };
	tool: { name: string };
	loan: { startDate: string; endDate: string };
	/** App path of the loan the message is about. */
	path: string;
}

export interface ReminderDraft extends MessageDraft {
	loan: { startDate: string; endDate: string; daysOverdue: number };
}

/** One attempt to push a message, already counted against its row. */
export interface DispatchReservation {
	attempt: number;
	draft: MessageDraft;
}
