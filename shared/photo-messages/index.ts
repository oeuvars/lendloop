/**
 * The texts Convex and the photos service sign for each other. Each side builds them here, so
 * the two cannot drift. A request starts with digits and a receipt with a word, so neither
 * signature can pass for the other.
 */
export class PhotoMessages {
	/** Signed by Convex, to let a picture be stored or deleted. `timestamp` is in Unix seconds. */
	request({
		timestamp,
		method,
		path,
	}: {
		timestamp: number | string;
		method: string;
		path: string;
	}): string {
		return `${timestamp}.${method}.${path}`;
	}

	/** Signed by the photos service once both files of a picture are stored. The size is the large one's. */
	receipt({ key, width, height }: { key: string; width: number; height: number }): string {
		return `stored.${key}.${width}x${height}`;
	}
}
