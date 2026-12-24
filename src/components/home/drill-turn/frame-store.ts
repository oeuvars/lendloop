import { DRILL_TURN } from "../constants";
import type { FrameBox, TurnManifest } from "../types";
import { closestTo, loadingOrder } from "./frame-order";

/** Fetches and decodes one set of trimmed frames and keeps them until it is disposed. */
export class FrameStore {
	private readonly frames = new Map<number, { bitmap: ImageBitmap; box: FrameBox }>();
	private readonly requests = new AbortController();

	private readonly frameSize: number;
	private readonly onFrame: () => void;

	constructor({ frameSize, onFrame }: { frameSize: number; onFrame: () => void }) {
		this.frameSize = frameSize;
		this.onFrame = onFrame;
	}

	/**
	 * Loads coarse to fine every frame after the first, which the still already shows. Loads
	 * nothing without the manifest, since a trimmed frame cannot be placed without its box.
	 */
	async load() {
		const boxes = await this.fetchBoxes();
		if (!boxes) return;

		const queue = loadingOrder({ frameCount: DRILL_TURN.FRAME_COUNT, strides: DRILL_TURN.LOADING_STRIDES }).filter(
			(index) => index > 0 && boxes[index],
		);
		const drain = async () => {
			for (let index = queue.shift(); index !== undefined && !this.requests.signal.aborted; index = queue.shift()) {
				await this.fetchFrame({ index, box: boxes[index] });
			}
		};

		await Promise.all(Array.from({ length: DRILL_TURN.CONCURRENT_REQUESTS }, drain));
	}

	/** The loaded frame nearest to `target`, or undefined when the still is as near. */
	closest(target: number) {
		const index = closestTo(target, { among: [0, ...this.frames.keys()] })!;
		const frame = this.frames.get(index);

		return frame && { index, ...frame };
	}

	dispose() {
		this.requests.abort();
		for (const { bitmap } of this.frames.values()) bitmap.close();
		this.frames.clear();
	}

	private async fetchBoxes() {
		try {
			const response = await fetch(DRILL_TURN.MANIFEST_PATH, { signal: this.requests.signal });
			if (!response.ok) return undefined;

			const manifest: TurnManifest = await response.json();
			return manifest.frames;
		} catch {
			return undefined;
		}
	}

	private async fetchFrame({ index, box }: { index: number; box: FrameBox }) {
		const file = String(index).padStart(2, "0");

		try {
			const response = await fetch(`${DRILL_TURN.FRAMES_PATH}${this.frameSize}/${file}.webp`, {
				signal: this.requests.signal,
			});
			if (!response.ok) return;

			const bitmap = await createImageBitmap(await response.blob());
			if (this.requests.signal.aborted) return bitmap.close();

			this.frames.set(index, { bitmap, box });
			this.onFrame();
		} catch {
			// A frame that fails to load or decode is left out, and its neighbors stand in.
		}
	}
}
