import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { refuse } from "../../lib/errors";
import type { Actor, AuditEntry } from "../types";

export class AuditLog<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly actor: Actor;

	constructor({ ctx, actor }: { ctx: Ctx; actor?: Actor }) {
		this.ctx = ctx;
		this.actor = actor;
	}

	async record(this: AuditLog<MutationCtx>, { action, target }: AuditEntry): Promise<void> {
		if (!this.actor) refuse("UNAUTHENTICATED");
		await this.ctx.db.insert("auditLog", {
			actorId: this.actor._id,
			action,
			targetType: target.type,
			targetId: target.id,
			at: Date.now(),
		});
	}
}
