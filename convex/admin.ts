import { paginationOptsValidator, type PaginationResult } from "convex/server";
import { v } from "convex/values";
import type {
	AdminListing,
	AdminLoan,
	AutomationHealth,
	LenderAccount,
	ToolSummary,
} from "../shared/types";
import { adminMutation, adminQuery } from "./lib/functions";
import { LendLoop } from "./model";

export const loans = adminQuery({
	args: { paginationOpts: paginationOptsValidator },
	handler: async (ctx, { paginationOpts }): Promise<PaginationResult<AdminLoan>> =>
		new LendLoop({ ctx, actor: ctx.actor }).loans.all(paginationOpts),
});

export const lenders = adminQuery({
	args: {},
	handler: async (ctx): Promise<LenderAccount[]> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.lenders(),
});

export const listing = adminQuery({
	args: { toolId: v.id("tools") },
	handler: async (ctx, { toolId }): Promise<AdminListing> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.detailAsAdmin(toolId),
});

export const listedBy = adminQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }): Promise<ToolSummary[]> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.listedBy(userId),
});

export const removeListing = adminMutation({
	args: { toolId: v.id("tools") },
	handler: async (ctx, { toolId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.removeAsAdmin(toolId),
});

export const markTrusted = adminMutation({
	args: { userId: v.id("users"), isTrustedLender: v.boolean() },
	handler: async (ctx, args): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).users.markTrusted(args),
});

export const automationHealth = adminQuery({
	args: {},
	handler: async (ctx): Promise<AutomationHealth> =>
		new LendLoop({ ctx, actor: ctx.actor }).automation.health(),
});
