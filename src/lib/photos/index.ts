import { errorMessages } from "@/lib/errors";
import { PHOTO } from "../../../shared/constants";
import type { PhotoTicket, StoredPhoto, ToolPhoto } from "../../../shared/types";
import { PHOTO_PREPARING, PHOTO_PROBLEMS } from "./constants";
import { PhotoFailure } from "./failure";
import { PhotoPreparer } from "./preparer";
import type { PreparedPicture } from "./types";
import { PhotoUploader } from "./uploader";

/** A lender's picture, from the chosen file to the photos service. */
export class Photos {
	private readonly preparer: Pick<PhotoPreparer, "prepare">;
	private readonly uploader: Pick<PhotoUploader, "send">;
	/**
	 * The one picture sent last, and the address it was stored under. Nothing is ever sent on the server,
	 * so its render and the hydration agree.
	 */
	private lastSent: { address: string; picture: PreparedPicture } | null = null;

	constructor({
		preparer = new PhotoPreparer(),
		uploader = new PhotoUploader(),
	}: {
		preparer?: Pick<PhotoPreparer, "prepare">;
		uploader?: Pick<PhotoUploader, "send">;
	} = {}) {
		this.preparer = preparer;
		this.uploader = uploader;
	}

	/** Makes a chosen file ready. Nothing leaves the browser. Throws a `PhotoFailure`. */
	async prepare(file: File): Promise<PreparedPicture> {
		if (file.size > PHOTO_PREPARING.FILE_MAX_BYTES) throw new PhotoFailure("too-large");

		try {
			return await this.preparer.prepare(file);
		} catch (error) {
			throw error instanceof PhotoFailure ? error : new PhotoFailure("unreadable");
		}
	}

	/**
	 * Sends a prepared picture with a ticket of its own, which `reserve` asks for. Throws a `PhotoFailure`
	 * for what happened to the picture, and passes on any other refusal of `reserve`.
	 */
	async send(
		picture: PreparedPicture,
		{ reserve, onProgress }: { reserve: () => Promise<PhotoTicket>; onProgress?: (share: number) => void },
	): Promise<StoredPhoto> {
		// Offline, `reserve` would wait for a connection instead of failing.
		if (globalThis.navigator?.onLine === false) throw new PhotoFailure("offline");

		let ticket: PhotoTicket;
		try {
			ticket = await reserve();
		} catch (error) {
			if (errorMessages.codeOf(error) === "LIMIT_REACHED") throw new PhotoFailure("too-many");
			throw error;
		}

		const stored = await this.uploader.send({ ticket, files: picture.files }, { onProgress });
		this.lastSent = { address: ticket.address, picture };

		return stored;
	}

	/**
	 * What to draw a photo from. The picture sent last is drawn from the browser's own copy, so that the
	 * page does not download what it has just sent. Every other photo is drawn from its own addresses.
	 */
	sourceOf(photo: ToolPhoto): ToolPhoto {
		const sent = this.lastSent;

		return sent && photo.large === `${sent.address}/${PHOTO.PARTS.LARGE}` ? sent.picture : photo;
	}

	/** The sentence for the field, or null for a failure that is not the picture's. */
	problemOf(error: unknown): string | null {
		return error instanceof PhotoFailure ? PHOTO_PROBLEMS[error.problem] : null;
	}

	/** Whether a picture was chosen here and is still to be sent. */
	isPrepared(photo: ToolPhoto | null): photo is PreparedPicture {
		return photo !== null && "files" in photo;
	}
}

export const photos = new Photos();
