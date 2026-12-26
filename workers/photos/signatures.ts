import { SIGNATURE } from "../../shared/constants";
import { PhotoMessages } from "../../shared/photo-messages";
import { Signer } from "../../shared/signer";
import type { StoredPhoto } from "../../shared/types";
import { REFUSALS } from "./constants";
import { Refusal } from "./refusal";

/** What the Worker checks and signs with the secret it shares with Convex. */
export class Signatures {
	private readonly secret: string;
	private readonly signer = new Signer();
	private readonly messages = new PhotoMessages();

	constructor({ secret }: { secret: string }) {
		this.secret = secret;
	}

	/** Refuses a request Convex did not sign for this method and path, or signed too long ago. */
	async verify(request: Request): Promise<void> {
		this.assertFresh(request);
		const isSigned = await this.signer.verify({
			message: this.messages.request({
				timestamp: request.headers.get(SIGNATURE.TIMESTAMP_HEADER) ?? "",
				method: request.method,
				path: new URL(request.url).pathname,
			}),
			signature: request.headers.get(SIGNATURE.HEADER),
			secrets: [this.secret],
		});
		if (!isSigned) throw new Refusal(REFUSALS.TICKET);
	}

	assertFresh(request: Request): void {
		if (!this.signer.isFresh(request.headers.get(SIGNATURE.TIMESTAMP_HEADER))) {
			throw new Refusal(REFUSALS.TICKET);
		}
	}

	/** Proves to Convex that a picture is stored and how large it is. */
	async receipt(stored: Omit<StoredPhoto, "receipt">): Promise<string> {
		return this.signer.sign({ message: this.messages.receipt(stored), secret: this.secret });
	}
}
