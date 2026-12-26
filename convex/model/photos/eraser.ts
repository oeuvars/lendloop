import { internal } from "../../_generated/api";
import type { Id } from "../../_generated/dataModel";
import type { ActionCtx } from "../../_generated/server";
import { PHOTO_POLICY } from "../../constants";
import { logPhoto } from "../../lib/log";
import { PhotoService } from "./service";
import type { Erasure } from "./types";

/**
 * The action side of the pictures: the delete that crosses the network to the photos service.
 * It has no database and reaches it only through internal functions.
 */
export class PhotoEraser {
	private readonly ctx: ActionCtx;
	private readonly service = new PhotoService();

	constructor({ ctx }: { ctx: ActionCtx }) {
		this.ctx = ctx;
	}

	/** Deletes the files of one discarded picture, if the ledger lets it. */
	async erase(photoId: Id<"photos">): Promise<null> {
		const erasure: Erasure | null = await this.ctx.runMutation(internal.photos.beginErase, {
			photoId,
		});
		if (!erasure) return null;
		const { key, attempt, isLast } = erasure;
		const code = await this.send(key);
		// A failure needs no report: the next attempt was dated before this one was sent.
		if (code === "deleted") {
			await this.ctx.runMutation(internal.photos.settleErase, { photoId, attempt, isLast });
		}
		logPhoto({ event: "delete", code, photoId, attempt });
		return null;
	}

	/** One signed DELETE. Only the service's own 204 counts as done. */
	private async send(key: string): Promise<Parameters<typeof logPhoto>[0]["code"]> {
		const { address, headers } = await this.service.signedRequest({ method: "DELETE", key });
		const abort = new AbortController();
		const timeout = setTimeout(() => abort.abort(), PHOTO_POLICY.REQUEST_TIMEOUT_MS);
		try {
			const { status } = await fetch(address, {
				method: "DELETE",
				headers,
				signal: abort.signal,
			});
			return status === 204 ? "deleted" : "refused";
		} catch {
			// The error's own text is dropped. It is not ours to vouch for.
			return abort.signal.aborted ? "timeout" : "unreachable";
		} finally {
			clearTimeout(timeout);
		}
	}
}
