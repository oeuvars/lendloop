import type { PhotoTicket, StoredPhoto, ToolPhoto } from "../../../shared/types";
import type { Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { refuse } from "../../lib/errors";
import { limiter } from "../../lib/limiter";
import type { Actor } from "../types";
import { PhotoLedger } from "./ledger";
import { PhotoService } from "./service";
import type { Erasure, PhotoRecord } from "./types";

// The root builds the action side too, so the folder offers its eraser.
export { PhotoEraser } from "./eraser";

/**
 * The pictures of tools: who may store one, which listing shows it, and when its files go.
 * With the service off nothing is stored or shown, and no argument that names a picture is taken.
 */
export class Photos<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly actor: Actor;
	private readonly service = new PhotoService();
	private readonly ledger: PhotoLedger<Ctx>;

	constructor({ ctx, actor }: { ctx: Ctx; actor?: Actor }) {
		this.ctx = ctx;
		this.actor = actor;
		this.ledger = new PhotoLedger({ ctx });
	}

	get isAvailable(): boolean {
		return this.service.isOn;
	}

	/** A listing's picture as an answer carries it. */
	view(record: PhotoRecord | undefined): ToolPhoto | null {
		return this.service.view(record);
	}

	/**
	 * Leave to store one picture, for the tool or for a new listing. The caller decides whether
	 * the signed-in user may change that tool.
	 */
	async reserve(
		this: Photos<MutationCtx>,
		{ toolId }: { toolId?: Id<"tools"> },
	): Promise<PhotoTicket> {
		if (!this.service.isOn) refuse("INVALID_TRANSITION");
		const ownerId = this.signedInId;
		await limiter.consume(this.ctx, { action: "RESERVE_PHOTO", by: ownerId });
		const key = crypto.randomUUID();
		const { address, headers, endsAt } = await this.service.signedRequest({ method: "PUT", key });
		await this.ledger.reserve({ key, ownerId, toolId, ticketEndsAt: endsAt });
		return { address, headers };
	}

	/**
	 * Checks what the browser says was stored and gives it to the tool, in the transaction of
	 * the caller's change. Returns what the listing keeps.
	 */
	async take(
		this: Photos<MutationCtx>,
		stored: StoredPhoto,
		{ toolId, isNewListing }: { toolId: Id<"tools">; isNewListing: boolean },
	): Promise<PhotoRecord> {
		if (!this.service.isOn || !(await this.service.isReceiptFor(stored))) refuse("INVALID_INPUT");
		const { key, width, height } = stored;
		await this.ledger.take({
			key,
			ownerId: this.signedInId,
			reservedFor: isNewListing ? undefined : toolId,
			toolId,
		});
		return { key, width, height };
	}

	/**
	 * A listed tool's picture after its owner's change: `next` in place of `current`, or none
	 * when `next` is null. Returns what the listing keeps.
	 */
	async replace(
		this: Photos<MutationCtx>,
		current: PhotoRecord | undefined,
		{ next, toolId }: { next: StoredPhoto | null; toolId: Id<"tools"> },
	): Promise<PhotoRecord | undefined> {
		if (!this.service.isOn) refuse("INVALID_INPUT");
		const taken = next ? await this.take(next, { toolId, isNewListing: false }) : undefined;
		await this.discard(current);
		return taken;
	}

	/** For the picture a listing stops showing. The caller takes it off the tool's row. */
	async discard(this: Photos<MutationCtx>, record: PhotoRecord | undefined): Promise<void> {
		if (record) await this.ledger.discard(record.key);
	}

	async beginErasure(
		this: Photos<MutationCtx>,
		photoId: Id<"photos">,
	): Promise<Erasure | null> {
		return this.service.isOn ? this.ledger.beginErasure(photoId) : null;
	}

	async settleErasure(
		this: Photos<MutationCtx>,
		report: { photoId: Id<"photos">; attempt: number; isLast: boolean },
	): Promise<null> {
		await this.ledger.settleErasure(report);
		return null;
	}

	async sweep(this: Photos<MutationCtx>): Promise<null> {
		if (this.service.isOn) await this.ledger.sweep();
		return null;
	}

	private get signedInId(): Id<"users"> {
		if (!this.actor) refuse("UNAUTHENTICATED");
		return this.actor._id;
	}
}
