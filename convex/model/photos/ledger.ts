import { internal } from "../../_generated/api";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { PHOTO_POLICY } from "../../constants";
import { refuse } from "../../lib/errors";
import type { Erasure } from "./types";

/**
 * Owner of the photos table and of every change to a row's status.
 *
 * The rule all of it keeps: every file in the bucket has a row here, and a row goes only after
 * a delete that was made when no ticket for its key works any more.
 */
export class PhotoLedger<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;

	constructor({ ctx }: { ctx: Ctx }) {
		this.ctx = ctx;
	}

	/** Written with the ticket, so there is a row before there can be a file. */
	async reserve(
		this: PhotoLedger<MutationCtx>,
		reservation: {
			key: string;
			ownerId: Id<"users">;
			toolId: Id<"tools"> | undefined;
			ticketEndsAt: number;
		},
	): Promise<void> {
		await this.ctx.db.insert("photos", {
			...reservation,
			status: "reserved",
			dueAt: Date.now() + PHOTO_POLICY.RESERVATION_MS,
			attempts: 0,
		});
	}

	/**
	 * Gives a reserved picture to a listing, once. `reservedFor` is the tool the ticket named,
	 * and undefined when it was for a new listing.
	 */
	async take(
		this: PhotoLedger<MutationCtx>,
		{
			key,
			ownerId,
			reservedFor,
			toolId,
		}: {
			key: string;
			ownerId: Id<"users">;
			reservedFor: Id<"tools"> | undefined;
			toolId: Id<"tools">;
		},
	): Promise<void> {
		const row = await this.find(key);
		if (row?.status !== "reserved" || row.ownerId !== ownerId || row.toolId !== reservedFor) {
			refuse("INVALID_INPUT");
		}
		await this.ctx.db.patch(row._id, { status: "attached", toolId, dueAt: undefined });
	}

	/** For a picture no listing shows any more. Its delete is due at once. */
	async discard(this: PhotoLedger<MutationCtx>, key: string): Promise<void> {
		const row = await this.find(key);
		if (!row) throw new Error("A listing names a picture that has no row");
		await this.ctx.db.patch(row._id, { status: "discarded", dueAt: Date.now(), attempts: 0 });
		await this.ctx.scheduler.runAfter(0, internal.photos.erase, { photoId: row._id });
	}

	/**
	 * The only gate to a delete. The attempt is counted, and the next one is dated, in the same
	 * transaction that checks it is due, so of two callers only one sends and a send that never
	 * reports back is tried again.
	 */
	async beginErasure(
		this: PhotoLedger<MutationCtx>,
		photoId: Id<"photos">,
	): Promise<Erasure | null> {
		const row = await this.ctx.db.get(photoId);
		const now = Date.now();
		if (row?.status !== "discarded" || row.dueAt === undefined || row.dueAt > now) return null;
		const attempt = row.attempts + 1;
		await this.ctx.db.patch(row._id, { attempts: attempt, dueAt: now + this.backoff(attempt) });
		return { key: row.key, attempt, isLast: now >= this.lastDeleteDue(row) };
	}

	/**
	 * For a delete the service carried out. One made while a ticket still worked keeps the row,
	 * because the ticket can have stored the files again since.
	 */
	async settleErasure(
		this: PhotoLedger<MutationCtx>,
		{ photoId, attempt, isLast }: { photoId: Id<"photos">; attempt: number; isLast: boolean },
	): Promise<void> {
		const row = await this.ctx.db.get(photoId);
		// A later attempt has moved the row on, and this report is old news.
		if (!row || row.attempts !== attempt) return;
		if (isLast) await this.ctx.db.delete(row._id);
		else await this.ctx.db.patch(row._id, { attempts: 0, dueAt: this.lastDeleteDue(row) });
	}

	/** Gives up on reservations that lapsed, and sends every delete that is due. */
	async sweep(this: PhotoLedger<MutationCtx>): Promise<void> {
		const now = Date.now();
		const due = await this.ctx.db
			.query("photos")
			// Rows with no time sort before every number, so the lower bound drops them.
			.withIndex("by_dueAt", (range) => range.gt("dueAt", 0).lte("dueAt", now))
			.take(PHOTO_POLICY.SWEEP_BATCH_SIZE);
		for (const row of due) {
			if (row.status === "reserved") {
				await this.ctx.db.patch(row._id, { status: "discarded", dueAt: now });
			}
			await this.ctx.scheduler.runAfter(0, internal.photos.erase, { photoId: row._id });
		}
	}

	private async find(key: string): Promise<Doc<"photos"> | null> {
		return this.ctx.db
			.query("photos")
			.withIndex("by_key", (range) => range.eq("key", key))
			.unique();
	}

	/** From this moment no ticket for the row's key works, on either clock. */
	private lastDeleteDue({ ticketEndsAt }: Doc<"photos">): number {
		return ticketEndsAt + PHOTO_POLICY.CLOCK_MARGIN_MS;
	}

	/** The wait after the given attempt. The last step repeats. */
	private backoff(attempt: number): number {
		const step = Math.min(Math.max(attempt, 1), PHOTO_POLICY.DELETE_BACKOFF_MS.length);
		return PHOTO_POLICY.DELETE_BACKOFF_MS[step - 1];
	}
}
