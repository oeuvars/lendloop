import type { PhotoType } from "../../shared/types";
import type { REFUSALS } from "./constants";

/** One of the ways a request is turned down. */
export type RefusalReason = (typeof REFUSALS)[keyof typeof REFUSALS];

/** An image with only what is needed to draw it. Type and size are what its bytes say. */
export interface CleanImage {
	type: PhotoType;
	width: number;
	height: number;
	bytes: Uint8Array<ArrayBuffer>;
}

/** As much of an R2 object as is read. */
export interface PhotoObject {
	body: ReadableStream;
	/** The quoted form, ready for an `ETag` header. */
	httpEtag: string;
	httpMetadata?: { contentType?: string };
}

/** As much of an R2 bucket binding as is used. */
export interface PhotoBucket {
	get(name: string): Promise<PhotoObject | null>;
	/** Null when a condition of `onlyIf` does not hold, and nothing is written. */
	put(
		name: string,
		value: Uint8Array,
		options: { onlyIf: Headers; httpMetadata: { contentType: string } },
	): Promise<object | null>;
	delete(names: string[]): Promise<void>;
}

/** The bindings Cloudflare hands the Worker. */
export interface PhotosEnvironment {
	PHOTOS: PhotoBucket;
	PHOTOS_SECRET: string;
}
