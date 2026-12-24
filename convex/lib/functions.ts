import type { DefaultFunctionArgs } from "convex/server";
import { ConvexError } from "convex/values";
import { customCtx, customMutation, customQuery } from "convex-helpers/server/customFunctions";
import { ERROR } from "../../shared/constants";
import type { ErrorCode } from "../../shared/types";
import type { Doc } from "../_generated/dataModel";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import { LendLoop } from "../model";
import { refuse } from "./errors";
import { logCall } from "./log";

type Handler = (ctx: QueryCtx, args: DefaultFunctionArgs) => unknown;

/** The code a log line carries for a thrown value. */
function codeOf(thrown: unknown): ErrorCode | "INTERNAL" {
	if (!(thrown instanceof ConvexError)) return "INTERNAL";
	const data: unknown = thrown.data;
	if (typeof data !== "object" || data === null || !("code" in data)) return "INTERNAL";
	return ERROR.CODES.find((code) => code === data.code) ?? "INTERNAL";
}

/** Leaves the actor on this call's own ctx object, where the log line picks it up. */
function attribute(ctx: QueryCtx, actor: Doc<"users">): void {
	Object.assign(ctx, { actorId: actor._id });
}

async function report(ctx: QueryCtx, code: ErrorCode | "OK" | "INTERNAL"): Promise<void> {
	const { name } = await ctx.meta.getFunctionMetadata();
	const actorId =
		"actorId" in ctx && typeof ctx.actorId === "string"
			? ctx.db.normalizeId("users", ctx.actorId)
			: null;
	logCall({ functionName: name, actorId, code });
}

/**
 * Wraps a raw builder so every refused or crashed call writes a log line, the
 * refusals of the wrappers below included.
 */
function logged<Builder>(builder: Builder, { logsSuccess }: { logsSuccess: boolean }): Builder {
	// `Builder` is an overloaded generic signature that a wrapper cannot restate.
	// Only `handler` is replaced, so the type is cast away here and back below.
	const register = builder as (definition: { handler: Handler }) => unknown;
	const wrapped = (definition: { handler: Handler }) =>
		register({
			...definition,
			handler: async (ctx: QueryCtx, args: DefaultFunctionArgs) => {
				try {
					const result = await definition.handler(ctx, args);
					if (logsSuccess) await report(ctx, "OK");
					return result;
				} catch (thrown) {
					await report(ctx, codeOf(thrown));
					throw thrown;
				}
			},
		});
	return wrapped as Builder;
}

const loggedQuery = logged(query, { logsSuccess: false });
const loggedMutation = logged(mutation, { logsSuccess: true });

/** The signed-in user's row, or null for an identity that has none yet. */
async function findActor(ctx: QueryCtx, tokenIdentifier: string): Promise<Doc<"users"> | null> {
	const actor = await new LendLoop({ ctx }).users.withToken(tokenIdentifier);
	if (actor) attribute(ctx, actor);
	return actor;
}

async function signIn(ctx: QueryCtx): Promise<Doc<"users">> {
	const identity = await ctx.auth.getUserIdentity();
	const actor = identity ? await findActor(ctx, identity.tokenIdentifier) : null;
	if (!actor) refuse("UNAUTHENTICATED");
	return actor;
}

async function signInAdmin(ctx: QueryCtx): Promise<Doc<"users">> {
	const actor = await signIn(ctx);
	if (actor.role !== "admin") refuse("FORBIDDEN");
	return actor;
}

/**
 * Subscribes a query to the community day. The result is unused, but this is not
 * dead code: a clock alone never runs a query again, so without the read an open
 * screen keeps yesterday's answers after midnight. It sits in the wrappers so
 * that a new query cannot leave it out.
 */
async function followDay(ctx: QueryCtx): Promise<void> {
	await new LendLoop({ ctx }).day.follow();
}

export const publicQuery = customQuery(
	loggedQuery,
	customCtx(async (ctx: QueryCtx) => {
		await followDay(ctx);
		return {};
	}),
);

export const userQuery = customQuery(
	loggedQuery,
	customCtx(async (ctx: QueryCtx) => {
		await followDay(ctx);
		return { actor: await signIn(ctx) };
	}),
);

export const userMutation = customMutation(
	loggedMutation,
	customCtx(async (ctx: MutationCtx) => ({ actor: await signIn(ctx) })),
);

export const adminQuery = customQuery(
	loggedQuery,
	customCtx(async (ctx: QueryCtx) => {
		await followDay(ctx);
		return { actor: await signInAdmin(ctx) };
	}),
);

export const adminMutation = customMutation(
	loggedMutation,
	customCtx(async (ctx: MutationCtx) => ({ actor: await signInAdmin(ctx) })),
);

/**
 * For `users.ensure` only: a valid identity that may have no row yet, because
 * that function is what creates it.
 */
export const identityMutation = customMutation(
	loggedMutation,
	customCtx(async (ctx: MutationCtx) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) refuse("UNAUTHENTICATED");
		await findActor(ctx, identity.tokenIdentifier);
		return { identity };
	}),
);
