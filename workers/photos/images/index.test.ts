import { describe, expect, it } from "vitest";
import {
	ascii,
	chunk,
	extendedHeader,
	frame,
	huffmanTable,
	jfif,
	jpegFile,
	losslessImage,
	lossyImage,
	plainJpeg,
	plainWebp,
	profilePiece,
	quantizationTable,
	scan,
	segment,
	webpFile,
} from "../testing/images.fixture";
import { Images } from ".";

const images = new Images();
const size = { width: 640, height: 480 };
const clean = Array.from(plainJpeg(size));

/** What is left of a file, as plain numbers. */
function stripped(bytes: Uint8Array): number[] {
	return Array.from(images.strip(bytes).bytes);
}

/** Every way of cutting a file short. */
function prefixes(file: Uint8Array): Uint8Array[] {
	return Array.from({ length: file.length }, (_, length) => file.slice(0, length));
}

describe("JPEG", () => {
	const whole = (...extra: number[][]) =>
		jpegFile(jfif(), ...extra, quantizationTable(), frame(size), huffmanTable(), scan());

	it("keeps a picture with nothing to drop byte for byte, and reads its size", () => {
		const image = images.strip(plainJpeg(size));

		expect(image).toMatchObject({ type: "image/jpeg", width: 640, height: 480 });
		expect(Array.from(image.bytes)).toEqual(clean);
	});

	it.each([
		["Exif", segment(0xe1, [...ascii("Exif\0\0"), 1, 2, 3])],
		["XMP", segment(0xe1, ascii("http://ns.adobe.com/xap/1.0/\0<x:xmpmeta/>"))],
		["IPTC", segment(0xed, ascii("Photoshop 3.0\0where and who"))],
		["a comment", segment(0xfe, ascii("taken at home"))],
		["an unknown application segment", segment(0xeb, [9, 9, 9])],
		["an APP2 that is no ICC profile", segment(0xe2, ascii("MPF\0 a second image"))],
		["a JFXX thumbnail", segment(0xe0, [...ascii("JFXX\0"), 0x10, 1, 2, 3])],
		["a second JFIF header", jfif({ hasThumbnail: true })],
		["an Adobe segment", segment(0xee, [...ascii("Adobe"), 0, 100, 0, 0, 0, 0, 1])],
	])("drops %s", (_, extra) => {
		expect(stripped(whole(extra))).toEqual(clean);
	});

	it("drops everything after the end", () => {
		const trailed = new Uint8Array([...clean, ...ascii("a second file with its own Exif")]);

		expect(stripped(trailed)).toEqual(clean);
	});

	it("writes the JFIF header without its thumbnail", () => {
		const file = jpegFile(
			jfif({ hasThumbnail: true }),
			quantizationTable(),
			frame(size),
			huffmanTable(),
			scan(),
		);

		expect(stripped(file)).toEqual(clean);
	});

	it("keeps every scan of a progressive file and drops what stands between them", () => {
		const parts = [jfif(), quantizationTable(), frame({ ...size, marker: 0xc2 }), huffmanTable()];
		const second = [huffmanTable(), scan([0x44, 0x55])];
		const file = jpegFile(...parts, scan(), segment(0xfe, ascii("between")), ...second);

		expect(stripped(file)).toEqual(Array.from(jpegFile(...parts, scan(), ...second)));
	});

	it("keeps an ICC profile of 16 KB and drops a larger one whole", () => {
		const pieces = (length: number) => [
			profilePiece({ number: 1, count: 2, length: 8 * 1024 }),
			profilePiece({ number: 2, count: 2, length }),
		];
		const kept = whole(...pieces(8 * 1024));

		expect(stripped(kept)).toEqual(Array.from(kept));
		expect(stripped(whole(...pieces(8 * 1024 + 1)))).toEqual(clean);
	});

	it.each([0xc3, 0xc5, 0xc9, 0xcf])("refuses a frame coded as %i", (marker) => {
		const file = jpegFile(quantizationTable(), frame({ ...size, marker }), scan());

		expect(() => images.strip(file)).toThrow("image-unsupported");
	});

	it("refuses a file cut short anywhere", () => {
		for (const cut of prefixes(plainJpeg(size))) {
			expect(() => images.strip(cut)).toThrow(/image-(damaged|unsupported)/);
		}
	});

	it.each([
		["a length past the end of the file", jpegFile(jfif(), [0xff, 0xdb, 0xff, 0xff, 0])],
		["a length that does not count itself", jpegFile(jfif(), [0xff, 0xdb, 0, 1])],
		["a byte between two segments", jpegFile(jfif(), [0x00], frame(size), scan())],
		["no frame", jpegFile(jfif(), quantizationTable(), scan())],
		["no scan", jpegFile(jfif(), quantizationTable(), frame(size))],
		["two frames", jpegFile(frame(size), frame({ width: 1, height: 1 }), scan())],
		["a frame of no width", jpegFile(frame({ width: 0, height: 480 }), scan())],
		["a frame shorter than its components", jpegFile(segment(0xc0, [8, 0, 1, 0, 1, 3]), scan())],
		["a scan header of the wrong length", jpegFile(frame(size), segment(0xda, [2, 1, 0]))],
		["a second start", jpegFile([0xff, 0xd8], frame(size), scan())],
	])("refuses %s", (_, file) => {
		expect(() => images.strip(file)).toThrow("image-damaged");
	});
});

describe("WebP", () => {
	const profile = (length: number) =>
		chunk("ICCP", Array.from({ length }, (_, index) => index % 251));

	it.each([
		["lossy", plainWebp(size)],
		["lossless", webpFile(losslessImage(size))],
	])("keeps a plain %s picture byte for byte, and reads its size", (_, file) => {
		const image = images.strip(file);

		expect(image).toMatchObject({ type: "image/webp", width: 640, height: 480 });
		expect(Array.from(image.bytes)).toEqual(Array.from(file));
	});

	it("drops metadata and unknown chunks, clears their flags and writes the length anew", () => {
		const transparency = chunk("ALPH", [0, 1, 2]);
		const file = webpFile(
			// ICC, alpha, Exif and XMP, and the reserved bits.
			extendedHeader({ ...size, flags: 0xfd }),
			profile(20),
			transparency,
			lossyImage(size),
			chunk("EXIF", ascii("where and when")),
			chunk("XMP ", ascii("<x:xmpmeta/>")),
			chunk("JUNK", [1, 2, 3]),
		);

		expect(stripped(file)).toEqual(
			Array.from(
				webpFile(
					extendedHeader({ ...size, flags: 0x30 }),
					profile(20),
					transparency,
					lossyImage(size),
				),
			),
		);
	});

	it("drops an ICC profile over 16 KB and its flag", () => {
		const file = (length: number) =>
			webpFile(extendedHeader({ ...size, flags: 0x20 }), profile(length), lossyImage(size));

		expect(stripped(file(16 * 1024))).toEqual(Array.from(file(16 * 1024)));
		expect(stripped(file(16 * 1024 + 2))).toEqual(
			Array.from(webpFile(extendedHeader({ ...size, flags: 0 }), lossyImage(size))),
		);
	});

	it("drops everything after the length the file states", () => {
		const trailed = new Uint8Array([...plainWebp(size), ...ascii("more")]);

		expect(stripped(trailed)).toEqual(Array.from(plainWebp(size)));
	});

	it.each([
		["the animation flag", webpFile(extendedHeader({ ...size, flags: 0x02 }), lossyImage(size))],
		["an animation chunk", webpFile(chunk("ANIM", [0, 0, 0, 0, 0, 0]), lossyImage(size))],
		["a frame chunk", webpFile(extendedHeader({ ...size, flags: 0 }), chunk("ANMF", [0]))],
	])("refuses %s", (_, file) => {
		expect(() => images.strip(file)).toThrow("image-animated");
	});

	it("refuses a file cut short anywhere", () => {
		for (const cut of prefixes(plainWebp(size))) {
			expect(() => images.strip(cut)).toThrow(/image-(damaged|unsupported)/);
		}
	});

	it.each([
		["a chunk longer than the file", webpFile([...ascii("VP8 "), 255, 255, 255, 255, 0])],
		["a chunk header cut short", webpFile(lossyImage(size), ascii("JUNK"))],
		["no image", webpFile(extendedHeader({ ...size, flags: 0 }))],
		["two images", webpFile(lossyImage(size), losslessImage(size))],
		["a header that is not first", webpFile(lossyImage(size), extendedHeader({ ...size, flags: 0 }))],
		[
			"a canvas of another size",
			webpFile(extendedHeader({ width: 100, height: 100, flags: 0 }), lossyImage(size)),
		],
		["an image with no start code", webpFile(chunk("VP8 ", Array.from({ length: 12 }, () => 0)))],
		["a lossless image with no signature", webpFile(chunk("VP8L", [0, 0, 0, 0, 0]))],
	])("refuses %s", (_, file) => {
		expect(() => images.strip(file)).toThrow("image-damaged");
	});
});

describe("anything else", () => {
	it.each([
		["nothing", []],
		["text", ascii("<svg xmlns='http://www.w3.org/2000/svg'/>")],
		["a PNG", [0x89, ...ascii("PNG\r\n\x1a\n"), 0, 0, 0, 13]],
		["a GIF", ascii("GIF89a")],
		["another RIFF file", [...ascii("RIFF"), 4, 0, 0, 0, ...ascii("WAVE")]],
	])("refuses %s", (_, bytes) => {
		expect(() => images.strip(new Uint8Array(bytes))).toThrow("image-unsupported");
	});
});
