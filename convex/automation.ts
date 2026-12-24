import { v } from "convex/values";
import { internalAction, internalMutation } from "./_generated/server";
import { LendLoop } from "./model";
import type {
	ClaimResponse,
	DispatchReservation,
	ReminderDraft,
	SettleResult,
} from "./model/automation/types";
import {
	claimRequest,
	dispatchOutcome,
	failureRequest,
	resultRequest,
} from "./model/automation/validators";

export const dispatch = internalAction({
	args: { notificationId: v.id("notifications") },
	handler: async (ctx, { notificationId }): Promise<null> =>
		LendLoop.makeGateway(ctx).dispatch(notificationId),
});

export const beginDispatch = internalMutation({
	args: { notificationId: v.id("notifications") },
	handler: async (ctx, { notificationId }): Promise<DispatchReservation | null> =>
		new LendLoop({ ctx }).automation.beginDispatch(notificationId),
});

export const settleDispatch = internalMutation({
	args: {
		notificationId: v.id("notifications"),
		attempt: v.number(),
		outcome: dispatchOutcome,
	},
	handler: async (ctx, args): Promise<null> =>
		new LendLoop({ ctx }).automation.settleDispatch(args),
});

export const sweep = internalMutation({
	args: {},
	handler: async (ctx): Promise<null> => new LendLoop({ ctx }).automation.sweep(),
});

export const overdue = internalMutation({
	args: {},
	handler: async (ctx): Promise<ReminderDraft[]> => new LendLoop({ ctx }).automation.overdue(),
});

export const claim = internalMutation({
	args: claimRequest.fields,
	handler: async (ctx, args): Promise<ClaimResponse> =>
		new LendLoop({ ctx }).automation.claim(args),
});

export const settle = internalMutation({
	args: resultRequest.fields,
	handler: async (ctx, args): Promise<SettleResult> =>
		new LendLoop({ ctx }).automation.settle(args),
});

export const reportFailure = internalMutation({
	args: failureRequest.fields,
	handler: async (ctx, args): Promise<null> =>
		new LendLoop({ ctx }).automation.reportFailure(args),
});
