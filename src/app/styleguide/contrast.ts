import { LUMINANCE } from "./constants";

/** Reads `#rrggbb` or `rgb(r g b / a)` into channels from 0 to 255 and an alpha. */
function parseColor(color: string) {
	if (color.startsWith("#")) {
		return { channels: [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16)), alpha: 1 };
	}

	const [red, green, blue, alpha = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
	return { channels: [red, green, blue], alpha };
}

function luminance(channels: number[]) {
	return channels.reduce((sum, channel, index) => {
		const value = channel / 255;
		const linear =
			value <= LUMINANCE.LINEAR_LIMIT
				? value / LUMINANCE.LINEAR_DIVISOR
				: ((value + LUMINANCE.CURVE_OFFSET) / (1 + LUMINANCE.CURVE_OFFSET)) ** LUMINANCE.CURVE_EXPONENT;
		return sum + linear * LUMINANCE.WEIGHTS[index];
	}, 0);
}

/** The WCAG contrast ratio of a color laid over an opaque one, as "4.5:1". */
export function contrastRatio(color: string, { against }: { against: string }) {
	const under = parseColor(against).channels;
	const { channels, alpha } = parseColor(color);
	const over = channels.map((channel, index) => channel * alpha + under[index] * (1 - alpha));
	const [lighter, darker] = [luminance(over), luminance(under)].sort((first, second) => second - first);

	return `${((lighter + LUMINANCE.FLARE) / (darker + LUMINANCE.FLARE)).toFixed(1)}:1`;
}
