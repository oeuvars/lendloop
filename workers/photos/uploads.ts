import { PHOTO } from "../../shared/constants";
import type { StoredPhoto } from "../../shared/types";
import { REFUSALS, UPLOAD } from "./constants";
import { Images } from "./images";
import { Refusal } from "./refusal";
import type { Signatures } from "./signatures";
import type { PhotoStore } from "./store";
import type { CleanImage } from "./types";

/** Takes the two files of one picture from a browser that holds a ticket. */
export class Uploads {
	private readonly signatures: Signatures;
	private readonly store: PhotoStore;
	private readonly images = new Images();

	constructor({ signatures, store }: { signatures: Signatures; store: PhotoStore }) {
		this.signatures = signatures;
		this.store = store;
	}

	/** Each check comes before the work the next one would waste. */
	async accept(request: Request, { key }: { key: string }): Promise<StoredPhoto> {
		await this.signatures.verify(request);
		this.assertLength(request);
		const files = await this.files(request);
		if (
			files.large.size > PHOTO.LARGE_MAX_BYTES ||
			files.small.size > PHOTO.SMALL_MAX_BYTES
		) {
			throw new Refusal(REFUSALS.PART_TOO_LARGE);
		}
		const large = await this.picture(files.large, { maxEdge: PHOTO.LARGE_MAX_EDGE });
		const small = await this.picture(files.small, { maxEdge: PHOTO.SMALL_MAX_EDGE });
		// A slow body can outlive the ticket, and Convex counts on nothing being stored after it.
		this.signatures.assertFresh(request);
		await this.keep(key, { large, small });
		const stored = { key, width: large.width, height: large.height };
		return { ...stored, receipt: await this.signatures.receipt(stored) };
	}

	/**
	 * Writes both files at once, as one after the other costs a second on the real service.
	 * Both writes have ended before this returns or throws, also when one of them failed.
	 */
	private async keep(
		key: string,
		{ large, small }: { large: CleanImage; small: CleanImage },
	): Promise<void> {
		const writes = await Promise.allSettled([
			this.store.add(`${key}/${PHOTO.PARTS.LARGE}`, large),
			this.store.add(`${key}/${PHOTO.PARTS.SMALL}`, small),
		]);
		if (writes.some((write) => write.status === "fulfilled" && !write.value)) {
			throw new Refusal(REFUSALS.ALREADY_STORED);
		}
		const failure = writes.find((write) => write.status === "rejected");
		if (failure) throw failure.reason;
	}

	/** Judged by the header, before a byte of the body is read. */
	private assertLength(request: Request): void {
		const length = request.headers.get("Content-Length");
		if (length === null || !/^\d+$/.test(length)) throw new Refusal(REFUSALS.LENGTH_MISSING);
		if (Number(length) > UPLOAD.MAX_BODY_BYTES) throw new Refusal(REFUSALS.BODY_TOO_LARGE);
	}

	private async files(request: Request): Promise<{ large: Blob; small: Blob }> {
		let form: FormData;
		try {
			form = await request.formData();
		} catch {
			throw new Refusal(REFUSALS.BODY_UNREADABLE);
		}
		const large = form.get(PHOTO.PARTS.LARGE);
		const small = form.get(PHOTO.PARTS.SMALL);
		// A field with no file arrives as text.
		if (!large || !small || typeof large === "string" || typeof small === "string") {
			throw new Refusal(REFUSALS.PART_MISSING);
		}
		return { large, small };
	}

	/** The file's name and stated type are never looked at. */
	private async picture(file: Blob, { maxEdge }: { maxEdge: number }): Promise<CleanImage> {
		const image = this.images.strip(new Uint8Array(await file.arrayBuffer()));
		if (image.width > maxEdge || image.height > maxEdge) {
			throw new Refusal(REFUSALS.EDGE_TOO_LONG);
		}
		return image;
	}
}
