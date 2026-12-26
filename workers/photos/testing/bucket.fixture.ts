import type { PhotoBucket, PhotoObject } from "../types";

/** A bucket in memory that keeps R2's promise about `onlyIf` with `If-None-Match: *`. */
export class MemoryBucket implements PhotoBucket {
	readonly objects = new Map<
		string,
		{ bytes: Uint8Array<ArrayBuffer>; contentType: string; version: number }
	>();
	private writes = 0;

	async get(name: string): Promise<PhotoObject | null> {
		const object = this.objects.get(name);
		if (!object) return null;
		return {
			// The test runtime's own stream class, which its `Response` recognizes.
			body: new ReadableStream({
				start(controller) {
					controller.enqueue(object.bytes.slice());
					controller.close();
				},
			}),
			httpEtag: `"${object.version}"`,
			httpMetadata: { contentType: object.contentType },
		};
	}

	async put(
		name: string,
		value: Uint8Array,
		{ onlyIf, httpMetadata }: { onlyIf: Headers; httpMetadata: { contentType: string } },
	): Promise<object | null> {
		if (onlyIf.get("If-None-Match") === "*" && this.objects.has(name)) return null;
		this.writes += 1;
		this.objects.set(name, {
			bytes: new Uint8Array(value),
			contentType: httpMetadata.contentType,
			version: this.writes,
		});
		return {};
	}

	async delete(names: string[]): Promise<void> {
		for (const name of names) this.objects.delete(name);
	}

	/** A stored file as plain numbers, which compare across realms. */
	bytesOf(name: string): number[] | undefined {
		const object = this.objects.get(name);
		return object && Array.from(object.bytes);
	}
}
