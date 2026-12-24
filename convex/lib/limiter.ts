import { RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { RATE_LIMITS } from "../constants";
import { refuse } from "./errors";

class Limiter {
	private readonly buckets = new RateLimiter(components.rateLimiter, RATE_LIMITS);

	/**
	 * Takes one token from the user's bucket for this action. A mutation that is
	 * refused later rolls the token back with everything else.
	 */
	async consume(
		ctx: MutationCtx,
		{ action, by }: { action: keyof typeof RATE_LIMITS; by: Id<"users"> },
	): Promise<void> {
		const { ok } = await this.buckets.limit(ctx, action, { key: by });
		if (!ok) refuse("LIMIT_REACHED");
	}
}

export const limiter = new Limiter();
