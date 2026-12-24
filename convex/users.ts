import { v } from "convex/values";
import type { Profile } from "../shared/types";
import { internalMutation } from "./_generated/server";
import { identityMutation, userQuery } from "./lib/functions";
import { LendLoop } from "./model";

export const ensure = identityMutation({
	args: {},
	handler: async (ctx): Promise<Profile> => new LendLoop({ ctx }).users.ensure(ctx.identity),
});

export const me = userQuery({
	args: {},
	handler: async (ctx): Promise<Profile> => new LendLoop({ ctx, actor: ctx.actor }).users.me(),
});

export const promote = internalMutation({
	args: { email: v.string() },
	handler: async (ctx, { email }): Promise<null> => new LendLoop({ ctx }).users.promote(email),
});
