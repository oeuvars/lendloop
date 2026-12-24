import { v } from "convex/values";
import type { BorrowedLoan, IncomingLoan } from "../shared/types";
import type { Id } from "./_generated/dataModel";
import { userMutation, userQuery } from "./lib/functions";
import { LendLoop } from "./model";

export const request = userMutation({
	args: { toolId: v.id("tools"), startDate: v.string(), endDate: v.string() },
	handler: async (ctx, args): Promise<{ loanId: Id<"loans"> }> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.request(args),
});

export const approve = userMutation({
	args: { loanId: v.id("loans") },
	handler: async (ctx, { loanId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.approve(loanId),
});

export const decline = userMutation({
	args: { loanId: v.id("loans") },
	handler: async (ctx, { loanId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.decline(loanId),
});

export const cancel = userMutation({
	args: { loanId: v.id("loans") },
	handler: async (ctx, { loanId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.cancel(loanId),
});

export const markReturned = userMutation({
	args: { loanId: v.id("loans") },
	handler: async (ctx, { loanId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.markReturned(loanId),
});

export const mine = userQuery({
	args: {},
	handler: async (ctx): Promise<BorrowedLoan[]> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.mine(),
});

export const incoming = userQuery({
	args: {},
	handler: async (ctx): Promise<IncomingLoan[]> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.incoming(),
});
