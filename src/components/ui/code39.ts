import { CODE39 } from "./constants";
import type { Barcode, BarcodeBar } from "./types";

/**
 * Encodes a value as Code 39. Letters are carried in upper case. Returns null for an empty
 * value or one holding a character the symbology cannot carry, so no barcode is ever partial.
 */
export function encodeCode39(value: string): Barcode | null {
	const text = value.toUpperCase();
	if (!text || text.includes(CODE39.DELIMITER)) return null;

	const bars: BarcodeBar[] = [];
	let offset = 0;

	for (const character of [CODE39.DELIMITER, ...text, CODE39.DELIMITER]) {
		const pattern = CODE39.PATTERNS[character as keyof typeof CODE39.PATTERNS];
		if (!pattern) return null;
		if (offset > 0) offset += CODE39.NARROW_UNITS;

		for (const [index, element] of [...pattern].entries()) {
			const width = element === "w" ? CODE39.WIDE_UNITS : CODE39.NARROW_UNITS;
			// Even positions are bars and odd positions are the spaces between them.
			if (index % 2 === 0) bars.push({ offset, width });
			offset += width;
		}
	}

	return { bars, width: offset };
}
