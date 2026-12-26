import { COLOR_PROFILE, JPEG, REFUSALS } from "../constants";
import { Refusal } from "../refusal";
import type { CleanImage } from "../types";

/**
 * A JPEG rebuilt from the parts that draw it: the start, the JFIF header without its
 * thumbnail, a small ICC profile, the tables, the frame, the scans and the end. Every other
 * segment is left out, and so is everything after the end. Every length in the file may be a
 * lie, so each is checked against the bytes that are there.
 */
export class Jpeg {
	recognizes(bytes: Uint8Array): boolean {
		return bytes[0] === JPEG.PREFIX && bytes[1] === JPEG.START && bytes[2] === JPEG.PREFIX;
	}

	strip(bytes: Uint8Array): CleanImage {
		const parts: Uint8Array[] = [bytes.subarray(0, 2)];
		const profile = new Set<Uint8Array>();
		let size: { width: number; height: number } | null = null;
		let hasHeader = false;
		let hasScan = false;
		let position = 2;

		for (;;) {
			if (bytes[position] !== JPEG.PREFIX) this.damaged();
			// Any number of prefix bytes may pad a marker.
			while (bytes[position + 1] === JPEG.PREFIX) position++;
			const marker = bytes[position + 1];
			if (marker === JPEG.END) {
				if (!size || !hasScan) this.damaged();
				parts.push(bytes.subarray(position, position + 2));
				const kept = this.withoutLargeProfile(parts, profile);
				return { type: "image/jpeg", ...size, bytes: this.joined(kept) };
			}
			if (marker === JPEG.TEMPORARY) {
				position += 2;
				continue;
			}
			// These have no length, and none of them belongs between segments.
			if (marker === JPEG.STUFFED || marker === JPEG.START || this.isRestart(marker)) {
				this.damaged();
			}
			const length = (bytes[position + 2] << 8) | bytes[position + 3];
			let end = position + 2 + length;
			// A marker cut short makes `length` 0, and `end` past the file is a length that lies.
			if (marker === undefined || length < 2 || end > bytes.length) this.damaged();
			const segment = bytes.subarray(position, end);
			const payload = segment.subarray(4);

			if (JPEG.FRAMES.includes(marker)) {
				// A second frame would let the stated size differ from the drawn one.
				if (size) this.damaged();
				size = this.frameSize(payload);
				parts.push(segment);
			} else if (JPEG.UNDRAWABLE_FRAMES.includes(marker)) {
				throw new Refusal(REFUSALS.IMAGE_UNSUPPORTED);
			} else if (marker === JPEG.SCAN) {
				const components = payload[0];
				if (!size || !components || payload.length !== 4 + 2 * components) this.damaged();
				end = this.scanEnd(bytes, end);
				parts.push(bytes.subarray(position, end));
				hasScan = true;
			} else if (JPEG.TABLES.includes(marker)) {
				parts.push(segment);
			} else if (marker === JPEG.APP0 && this.opensWith(payload, JPEG.JFIF_NAME)) {
				if (!hasHeader && payload.length >= JPEG.JFIF_FIELDS_LENGTH) {
					parts.push(this.headerWithoutThumbnail(payload));
					hasHeader = true;
				}
			} else if (marker === JPEG.APP2 && this.opensWith(payload, JPEG.ICC_NAME)) {
				if (payload.length < JPEG.ICC_HEADER_LENGTH) this.damaged();
				parts.push(segment);
				profile.add(segment);
			}
			position = end;
		}
	}

	/** Where the coded data of a scan stops: at the first marker that is not part of it. */
	private scanEnd(bytes: Uint8Array, from: number): number {
		for (let position = from; position + 1 < bytes.length; position++) {
			if (bytes[position] !== JPEG.PREFIX) continue;
			const next = bytes[position + 1];
			if (next === JPEG.STUFFED || this.isRestart(next)) position++;
			else if (next !== JPEG.PREFIX) return position;
		}
		this.damaged();
	}

	private frameSize(payload: Uint8Array): { width: number; height: number } {
		// Precision, height, width, the number of components, then three bytes for each.
		const components = payload[5];
		if (!components || payload.length !== 6 + 3 * components) this.damaged();
		const height = (payload[1] << 8) | payload[2];
		const width = (payload[3] << 8) | payload[4];
		if (width === 0 || height === 0) this.damaged();
		return { width, height };
	}

	/** A thumbnail can show what was cropped away, so the header is written with none. */
	private headerWithoutThumbnail(payload: Uint8Array): Uint8Array {
		const length = 2 + JPEG.JFIF_FIELDS_LENGTH + 2;
		return new Uint8Array([
			JPEG.PREFIX,
			JPEG.APP0,
			0,
			length,
			...payload.subarray(0, JPEG.JFIF_FIELDS_LENGTH),
			0,
			0,
		]);
	}

	/** A profile is kept or dropped whole, by the sum of its pieces. */
	private withoutLargeProfile(parts: Uint8Array[], profile: Set<Uint8Array>): Uint8Array[] {
		let bytes = 0;
		// Four bytes of each segment are its marker and length.
		for (const piece of profile) bytes += piece.length - 4 - JPEG.ICC_HEADER_LENGTH;
		return bytes > COLOR_PROFILE.MAX_BYTES ? parts.filter((part) => !profile.has(part)) : parts;
	}

	private opensWith(payload: Uint8Array, name: string): boolean {
		return [...name].every((letter, index) => payload[index] === letter.charCodeAt(0));
	}

	private isRestart(marker: number): boolean {
		return marker >= JPEG.FIRST_RESTART && marker <= JPEG.LAST_RESTART;
	}

	private joined(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
		const whole = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
		let position = 0;
		for (const part of parts) {
			whole.set(part, position);
			position += part.length;
		}
		return whole;
	}

	private damaged(): never {
		throw new Refusal(REFUSALS.IMAGE_DAMAGED);
	}
}
