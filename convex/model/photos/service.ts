import { PHOTO, SIGNATURE } from "../../../shared/constants";
import { PhotoMessages } from "../../../shared/photo-messages";
import { Signer } from "../../../shared/signer";
import type { StoredPhoto, ToolPhoto } from "../../../shared/types";
import type { PhotoRecord, SignedRequest } from "./types";

/** Convex's side of the photos service: its two settings, its addresses and its signatures. */
export class PhotoService {
	private readonly signer = new Signer();
	private readonly messages = new PhotoMessages();

	/** True when both settings have a value. */
	get isOn(): boolean {
		return this.settings !== null;
	}

	/** The addresses of a listing's picture, or null when it has none or the service is off. */
	view(record: PhotoRecord | undefined): ToolPhoto | null {
		const { settings } = this;
		if (!settings || !record) return null;
		const address = `${settings.url}/${record.key}`;
		return {
			large: `${address}/${PHOTO.PARTS.LARGE}`,
			small: `${address}/${PHOTO.PARTS.SMALL}`,
			width: record.width,
			height: record.height,
		};
	}

	/** One method on one picture, signed now. */
	async signedRequest({
		method,
		key,
	}: {
		method: "PUT" | "DELETE";
		key: string;
	}): Promise<SignedRequest> {
		const { settings } = this;
		if (!settings) throw new Error("The photos service is off");
		const address = `${settings.url}/${key}`;
		const timestamp = Math.floor(Date.now() / SIGNATURE.TIMESTAMP_UNIT_MS);
		const message = this.messages.request({ timestamp, method, path: new URL(address).pathname });
		return {
			address,
			headers: {
				[SIGNATURE.TIMESTAMP_HEADER]: String(timestamp),
				[SIGNATURE.HEADER]: await this.signer.sign({ message, secret: settings.secret }),
			},
			endsAt: timestamp * SIGNATURE.TIMESTAMP_UNIT_MS + SIGNATURE.TOLERANCE_MS,
		};
	}

	/** True when the service signed for exactly this key and size. */
	async isReceiptFor({ receipt, ...stored }: StoredPhoto): Promise<boolean> {
		return this.signer.verify({
			message: this.messages.receipt(stored),
			signature: receipt,
			secrets: [this.settings?.secret],
		});
	}

	/** Read on every use, so a change on the deployment counts from the next call. */
	private get settings(): { url: string; secret: string } | null {
		const url = process.env.PHOTOS_URL;
		const secret = process.env.PHOTOS_SECRET;
		return url && secret ? { url: url.replace(/\/+$/, ""), secret } : null;
	}
}
