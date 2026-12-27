import { paginationOptsValidator, type PaginationResult } from "convex/server";
import { v } from "convex/values";
import type { FreeTools, Listing, ToolDetail, ToolSummary } from "../shared/types";
import type { Id } from "./_generated/dataModel";
import { userMutation, userQuery } from "./lib/functions";
import { toolCategory, toolCondition } from "./lib/validators";
import { LendLoop } from "./model";
import { storedPhoto } from "./model/photos/validators";

export const list = userQuery({
	args: { paginationOpts: paginationOptsValidator, category: v.optional(toolCategory) },
	handler: async (ctx, args): Promise<PaginationResult<ToolSummary>> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.list(args),
});

export const freeBetween = userQuery({
	args: { startDate: v.string(), endDate: v.string() },
	handler: async (ctx, args): Promise<FreeTools> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.freeBetween(args),
});

export const detail = userQuery({
	args: { toolId: v.string() },
	handler: async (ctx, { toolId }): Promise<ToolDetail> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.detail(toolId),
});

export const mine = userQuery({
	args: {},
	handler: async (ctx): Promise<Listing[]> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.mine(),
});

export const create = userMutation({
	args: {
		name: v.string(),
		category: toolCategory,
		condition: toolCondition,
		description: v.string(),
		photo: v.optional(storedPhoto),
	},
	handler: async (ctx, args): Promise<{ toolId: Id<"tools"> }> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.create(args),
});

export const edit = userMutation({
	args: {
		toolId: v.id("tools"),
		name: v.string(),
		category: toolCategory,
		condition: toolCondition,
		description: v.string(),
		// A picture puts it there or in place of the old one, null takes it away, and without
		// the argument it stays.
		photo: v.optional(v.union(storedPhoto, v.null())),
	},
	handler: async (ctx, args): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.edit(args),
});

export const remove = userMutation({
	args: { toolId: v.id("tools") },
	handler: async (ctx, { toolId }): Promise<null> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.remove(toolId),
});
