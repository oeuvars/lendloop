import { v } from "convex/values";
import type { PhotoTicket } from "../shared/types";
import { internalAction, internalMutation } from "./_generated/server";
import { userMutation, userQuery } from "./lib/functions";
import { LendLoop } from "./model";
import type { Erasure } from "./model/photos/types";

/** Whether the listing form offers a picture field. */
export const isAvailable = userQuery({
	args: {},
	handler: async (ctx): Promise<boolean> =>
		new LendLoop({ ctx, actor: ctx.actor }).photos.isAvailable,
});

export const reserve = userMutation({
	args: { toolId: v.optional(v.id("tools")) },
	handler: async (ctx, { toolId }): Promise<PhotoTicket> =>
		new LendLoop({ ctx, actor: ctx.actor }).tools.reservePhoto(toolId),
});

export const erase = internalAction({
	args: { photoId: v.id("photos") },
	handler: async (ctx, { photoId }): Promise<null> => LendLoop.makePhotoEraser(ctx).erase(photoId),
});

export const beginErase = internalMutation({
	args: { photoId: v.id("photos") },
	handler: async (ctx, { photoId }): Promise<Erasure | null> =>
		new LendLoop({ ctx }).photos.beginErasure(photoId),
});

export const settleErase = internalMutation({
	args: { photoId: v.id("photos"), attempt: v.number(), isLast: v.boolean() },
	handler: async (ctx, args): Promise<null> => new LendLoop({ ctx }).photos.settleErasure(args),
});

export const sweep = internalMutation({
	args: {},
	handler: async (ctx): Promise<null> => new LendLoop({ ctx }).photos.sweep(),
});
