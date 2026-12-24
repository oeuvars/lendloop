// Shapes shared by the internal functions and the HTTP actions, so a request is
// checked against exactly what the function it reaches accepts.
import { literals } from "convex-helpers/validators";
import { v } from "convex/values";
import { RESULT_REPORT } from "../../constants";

export const claimRequest = v.object({
	key: v.string(),
	executionId: v.string(),
});

export const resultRequest = v.object({
	key: v.string(),
	executionId: v.string(),
	outcome: literals(...RESULT_REPORT.OUTCOMES),
	channel: v.string(),
	error: v.optional(v.string()),
});

export const failureRequest = v.object({
	workflow: v.string(),
	executionId: v.string(),
	node: v.string(),
	message: v.string(),
	hasReachedSend: v.boolean(),
});

/** What became of one POST to n8n. */
export const dispatchOutcome = v.union(
	v.object({ status: v.literal("accepted") }),
	v.object({ status: literals("refused", "rejected"), reason: v.string() }),
);
