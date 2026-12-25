import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { LendLoop } from "./model";

/** Fills an empty deployment with demo data. Run it from the CLI. */
export const fill = internalMutation({
	args: {},
	handler: async (ctx): Promise<null> => new LendLoop({ ctx }).demo.fill(),
});

/** Lets a Clerk test account see a demo neighbor's tools and loans. Run it from the CLI. */
export const standIn = internalMutation({
	args: { email: v.string(), for: v.string() },
	handler: async (ctx, args): Promise<null> => new LendLoop({ ctx }).demo.standIn(args),
});

/**
 * Ends the stand-in for a demo neighbor. Whatever the account did as the neighbor
 * stays with the neighbor, and sent notifications stay sent. Run it from the CLI.
 */
export const standDown = internalMutation({
	args: { for: v.string() },
	handler: async (ctx, args): Promise<null> => new LendLoop({ ctx }).demo.standDown(args),
});
