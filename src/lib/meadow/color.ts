import { Color, SRGBColorSpace, Vector3 } from "three";

/** Reads a hex colour as the exact display values a shader should output. */
export function displayColor(hex: string): Vector3 {
	const { r, g, b } = new Color(hex).getRGB(
		{ r: 0, g: 0, b: 0 },
		SRGBColorSpace,
	);
	return new Vector3(r, g, b);
}
