import { REFUSALS } from "../constants";
import { Refusal } from "../refusal";
import type { CleanImage } from "../types";
import { Jpeg } from "./jpeg";
import { Webp } from "./webp";

/**
 * Takes a picture apart and puts together only what is needed to draw it, so no camera,
 * place or time goes into the bucket. Dropping rather than refusing matters: some browsers'
 * own encoders write such segments.
 */
export class Images {
	private readonly jpeg = new Jpeg();
	private readonly webp = new Webp();

	/** Told apart by the opening bytes alone. */
	strip(bytes: Uint8Array): CleanImage {
		if (this.jpeg.recognizes(bytes)) return this.jpeg.strip(bytes);
		if (this.webp.recognizes(bytes)) return this.webp.strip(bytes);
		throw new Refusal(REFUSALS.IMAGE_UNSUPPORTED);
	}
}
