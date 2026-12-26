import { COLOR_PROFILE, REFUSALS, WEBP } from "../constants";
import { Refusal } from "../refusal";
import type { CleanImage } from "../types";

/** One chunk of a RIFF file: its four letter name and its bytes, without the padding. */
type Chunk = { name: string; data: Uint8Array };

/**
 * A WebP rebuilt from the chunks that draw it: the extended header, a small ICC profile, the
 * transparency and the image. Metadata and unknown chunks are left out, and so is everything
 * after the length the file states. Every length may be a lie, so each is checked against the
 * bytes that are there.
 */
export class Webp {
	private readonly encoder = new TextEncoder();

	recognizes(bytes: Uint8Array): boolean {
		return this.letters(bytes, 0) === "RIFF" && this.letters(bytes, 8) === "WEBP";
	}

	strip(bytes: Uint8Array): CleanImage {
		const chunks = this.chunks(bytes);
		if (chunks.some(({ name }) => WEBP.ANIMATION_CHUNKS.includes(name))) this.animated();
		const header = this.only(chunks, "VP8X");
		if (header) {
			if (header !== chunks[0] || header.data.length !== WEBP.HEADER_LENGTH) this.damaged();
			if (header.data[0] & WEBP.ANIMATION_FLAG) this.animated();
		}
		const lossy = this.only(chunks, "VP8 ");
		const lossless = this.only(chunks, "VP8L");
		const image = lossy ?? lossless;
		if (!image || (lossy && lossless)) this.damaged();
		const size = lossy ? this.lossySize(lossy.data) : this.losslessSize(image.data);
		const profile = this.only(chunks, "ICCP");
		const alpha = this.only(chunks, "ALPH");
		if (!header) return { type: "image/webp", ...size, bytes: this.file([image]) };

		// Canvas width and height, each less one, in three bytes after the flags.
		if (
			this.number(header.data, { at: 4, length: 3 }) + 1 !== size.width ||
			this.number(header.data, { at: 7, length: 3 }) + 1 !== size.height
		) {
			this.damaged();
		}
		const keptProfile =
			profile && profile.data.length <= COLOR_PROFILE.MAX_BYTES ? profile : undefined;
		const data = header.data.slice();
		// The flags of what was left out are cleared, the reserved bits with them.
		data[0] = (data[0] & WEBP.ALPHA_FLAG) | (keptProfile ? WEBP.PROFILE_FLAG : 0);
		data.fill(0, 1, 4);
		// Lossless data carries its own transparency.
		const kept = [{ name: "VP8X", data }, keptProfile, lossy && alpha, image];
		return {
			type: "image/webp",
			...size,
			bytes: this.file(kept.filter((chunk) => chunk !== undefined)),
		};
	}

	private chunks(bytes: Uint8Array): Chunk[] {
		const end = 8 + this.number(bytes, { at: 4, length: 4 });
		if (end > bytes.length) this.damaged();
		const chunks: Chunk[] = [];
		let position = 12;
		while (position < end) {
			const length = this.number(bytes, { at: position + 4, length: 4 });
			// A chunk of odd length is followed by one byte of padding.
			const next = position + 8 + length + (length % 2);
			if (position + 8 > end || next > end) this.damaged();
			chunks.push({
				name: this.letters(bytes, position),
				data: bytes.subarray(position + 8, position + 8 + length),
			});
			position = next;
		}
		return chunks;
	}

	/** The chunk of this name, of which a file may have one. */
	private only(chunks: Chunk[], name: string): Chunk | undefined {
		const found = chunks.filter((chunk) => chunk.name === name);
		if (found.length > 1) this.damaged();
		return found[0];
	}

	private lossySize(data: Uint8Array): { width: number; height: number } {
		// A frame tag, whose lowest bit is 0 for a key frame, the start code, then the size.
		const isKeyFrame =
			data.length >= 10 &&
			(data[0] & 1) === 0 &&
			WEBP.LOSSY_START_CODE.every((byte, index) => data[3 + index] === byte);
		if (!isKeyFrame) this.damaged();
		// The two bits above the fourteen ask for scaling.
		const width = this.number(data, { at: 6, length: 2 }) & 0x3fff;
		const height = this.number(data, { at: 8, length: 2 }) & 0x3fff;
		if (width === 0 || height === 0) this.damaged();
		return { width, height };
	}

	private losslessSize(data: Uint8Array): { width: number; height: number } {
		if (data.length < 5 || data[0] !== WEBP.LOSSLESS_SIGNATURE) this.damaged();
		// Width and height, each less one, in fourteen bits.
		const bits = this.number(data, { at: 1, length: 4 });
		return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
	}

	/** A little endian number. Bytes past the end read as zero. */
	private number(bytes: Uint8Array, { at, length }: { at: number; length: number }): number {
		let value = 0;
		for (let index = length - 1; index >= 0; index--) {
			value = value * 256 + (bytes[at + index] ?? 0);
		}
		return value;
	}

	private letters(bytes: Uint8Array, at: number): string {
		return String.fromCharCode(...bytes.subarray(at, at + 4));
	}

	/** The RIFF file that holds these chunks, its length written anew. */
	private file(chunks: Chunk[]): Uint8Array<ArrayBuffer> {
		const length = chunks.reduce(
			(total, { data }) => total + 8 + data.length + (data.length % 2),
			4,
		);
		// A new array is zeros, so the padding bytes are written already.
		const bytes = new Uint8Array(8 + length);
		const view = new DataView(bytes.buffer);
		bytes.set(this.encoder.encode("RIFF"), 0);
		view.setUint32(4, length, true);
		bytes.set(this.encoder.encode("WEBP"), 8);
		let position = 12;
		for (const { name, data } of chunks) {
			bytes.set(this.encoder.encode(name), position);
			view.setUint32(position + 4, data.length, true);
			bytes.set(data, position + 8);
			position += 8 + data.length + (data.length % 2);
		}
		return bytes;
	}

	private animated(): never {
		throw new Refusal(REFUSALS.IMAGE_ANIMATED);
	}

	private damaged(): never {
		throw new Refusal(REFUSALS.IMAGE_DAMAGED);
	}
}
