import { PHOTO } from "../../shared/constants";
import type { CleanImage, PhotoBucket, PhotoObject } from "./types";

/** The files in the bucket. A picture's two files are `<key>/large` and `<key>/small`. */
export class PhotoStore {
	private readonly bucket: PhotoBucket;

	constructor({ bucket }: { bucket: PhotoBucket }) {
		this.bucket = bucket;
	}

	/** Writes a file under a free name. False when the name is taken, and nothing changes. */
	async add(name: string, { bytes, type }: CleanImage): Promise<boolean> {
		const written = await this.bucket.put(name, bytes, {
			onlyIf: new Headers({ "If-None-Match": "*" }),
			httpMetadata: { contentType: type },
		});
		return written !== null;
	}

	async read(name: string): Promise<PhotoObject | null> {
		return this.bucket.get(name);
	}

	/** Deletes both files of a picture. Files that are gone already are no error. */
	async remove(key: string): Promise<void> {
		await this.bucket.delete([`${key}/${PHOTO.PARTS.LARGE}`, `${key}/${PHOTO.PARTS.SMALL}`]);
	}
}
