/**
 * JPEG and WebP files built part by part, so a test says exactly what is in one. They have
 * the structure of the formats and no picture anybody could look at.
 */

type Size = { width: number; height: number };

/** The bytes of an ASCII string. */
export function ascii(text: string): number[] {
	return [...text].map((letter) => letter.charCodeAt(0));
}

/** One JPEG segment: the marker, the length that counts itself, the payload. */
export function segment(marker: number, payload: number[]): number[] {
	const length = payload.length + 2;
	return [0xff, marker, length >> 8, length & 0xff, ...payload];
}

/** A JFIF header, with a thumbnail of one pixel when asked. */
export function jfif({ hasThumbnail = false }: { hasThumbnail?: boolean } = {}): number[] {
	const thumbnail = hasThumbnail ? [1, 1, 200, 100, 50] : [0, 0];
	return segment(0xe0, [...ascii("JFIF\0"), 1, 2, 1, 0, 72, 0, 72, ...thumbnail]);
}

export function quantizationTable(): number[] {
	return segment(0xdb, [0, ...Array.from({ length: 64 }, (_, index) => index + 1)]);
}

/** A frame of one component. `marker` says how it is coded, baseline by default. */
export function frame({ width, height, marker = 0xc0 }: Size & { marker?: number }): number[] {
	const size = [height >> 8, height & 0xff, width >> 8, width & 0xff];
	return segment(marker, [8, ...size, 1, 1, 0x11, 0]);
}

export function huffmanTable(): number[] {
	return segment(0xc4, [0, 1, ...Array.from({ length: 15 }, () => 0), 0]);
}

/** A scan header and its coded data, by default with a stuffed byte and a restart marker. */
export function scan(data: number[] = [0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56]): number[] {
	return [...segment(0xda, [1, 1, 0, 0, 63, 0]), ...data];
}

/** One piece of an ICC profile with this many bytes of the profile itself. */
export function profilePiece({
	number = 1,
	count = 1,
	length,
}: {
	number?: number;
	count?: number;
	length: number;
}): number[] {
	const profile = Array.from({ length }, (_, index) => index % 251);
	return segment(0xe2, [...ascii("ICC_PROFILE\0"), number, count, ...profile]);
}

/** A file of these segments between the start and the end markers. */
export function jpegFile(...segments: number[][]): Uint8Array<ArrayBuffer> {
	return new Uint8Array([0xff, 0xd8, ...segments.flat(), 0xff, 0xd9]);
}

/** The smallest whole JPEG: nothing in it the Worker would drop. */
export function plainJpeg(size: Size): Uint8Array<ArrayBuffer> {
	return jpegFile(jfif(), quantizationTable(), frame(size), huffmanTable(), scan());
}

function littleEndian(value: number, length: number): number[] {
	return Array.from({ length }, (_, index) => Math.floor(value / 256 ** index) % 256);
}

/** One chunk with its padding byte. */
export function chunk(name: string, data: number[]): number[] {
	const padding = data.length % 2 ? [0] : [];
	return [...ascii(name), ...littleEndian(data.length, 4), ...data, ...padding];
}

export function webpFile(...chunks: number[][]): Uint8Array<ArrayBuffer> {
	const body = [...ascii("WEBP"), ...chunks.flat()];
	return new Uint8Array([...ascii("RIFF"), ...littleEndian(body.length, 4), ...body]);
}

/** The `VP8X` chunk. The canvas size is written less one. */
export function extendedHeader({ width, height, flags }: Size & { flags: number }): number[] {
	const canvas = [...littleEndian(width - 1, 3), ...littleEndian(height - 1, 3)];
	return chunk("VP8X", [flags, 0, 0, 0, ...canvas]);
}

/** A lossy key frame of this size, of odd length so that it is padded. */
export function lossyImage({ width, height }: Size): number[] {
	const size = [...littleEndian(width, 2), ...littleEndian(height, 2)];
	return chunk("VP8 ", [0x10, 0, 0, 0x9d, 0x01, 0x2a, ...size, 7]);
}

export function losslessImage({ width, height }: Size): number[] {
	const bits = width - 1 + (height - 1) * 2 ** 14;
	return chunk("VP8L", [0x2f, ...littleEndian(bits, 4), 7]);
}

/** The smallest whole WebP: one lossy image and nothing else. */
export function plainWebp(size: Size): Uint8Array<ArrayBuffer> {
	return webpFile(lossyImage(size));
}
