import { AUTOMATION_HEALTH } from "../../../shared/constants";
import type { WorkflowFailure, WorkflowHeartbeat } from "../../../shared/types";
import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { SCHEDULED_WORKFLOWS } from "../../constants";
import { redact } from "./redact";
import type { FailureReport } from "./types";

/** What n8n itself is doing: crashed runs, and when each scheduled workflow last called. */
export class Monitor<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;

	constructor({ ctx }: { ctx: Ctx }) {
		this.ctx = ctx;
	}

	/** One row per execution, so a repeated report changes nothing. */
	async record(
		this: Monitor<MutationCtx>,
		{ workflow, executionId, node, message }: FailureReport,
	): Promise<void> {
		const details = {
			workflow: redact(workflow),
			node: redact(node),
			message: redact(message),
		};
		const existing = await this.ctx.db
			.query("automationFailures")
			.withIndex("by_executionId", (range) => range.eq("executionId", executionId))
			.unique();
		if (existing) await this.ctx.db.patch(existing._id, details);
		else {
			await this.ctx.db.insert("automationFailures", {
				...details,
				executionId,
				occurredAt: Date.now(),
			});
		}
	}

	async beat(this: Monitor<MutationCtx>, workflow: string): Promise<void> {
		const existing = await this.heartbeat(workflow);
		if (existing) await this.ctx.db.patch(existing._id, { lastSeenAt: Date.now() });
		else await this.ctx.db.insert("automationHeartbeats", { workflow, lastSeenAt: Date.now() });
	}

	/** Newest first. */
	async failures(): Promise<WorkflowFailure[]> {
		const rows = await this.ctx.db
			.query("automationFailures")
			.order("desc")
			.take(AUTOMATION_HEALTH.RECENT_FAILURES);
		return rows.map(({ _id, workflow, executionId, node, message, occurredAt }) => ({
			failureId: _id,
			workflow,
			executionId,
			node,
			message,
			occurredAt,
		}));
	}

	/** Every scheduled workflow, the ones never heard from included. */
	async heartbeats(): Promise<WorkflowHeartbeat[]> {
		return Promise.all(
			Object.values(SCHEDULED_WORKFLOWS).map(async (workflow) => {
				const row = await this.heartbeat(workflow);
				return { workflow, lastSeenAt: row?.lastSeenAt ?? null };
			}),
		);
	}

	private async heartbeat(workflow: string): Promise<Doc<"automationHeartbeats"> | null> {
		return this.ctx.db
			.query("automationHeartbeats")
			.withIndex("by_workflow", (range) => range.eq("workflow", workflow))
			.unique();
	}
}
