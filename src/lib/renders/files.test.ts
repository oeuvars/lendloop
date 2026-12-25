// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TOOL_RENDERS } from "./constants";
import { toolRenders } from "./index";

const served = fileURLToPath(new URL("../../../public", import.meta.url));

/** The size of a picture, from the header a WebP with transparency opens with. */
function sizeOf(address: string) {
	const file = readFileSync(join(served, address));
	expect(file.toString("ascii", 12, 16)).toBe("VP8X");

	// The header holds each measure less one, in three bytes.
	return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
}

describe("the files of the tool pictures", () => {
	it.each(TOOL_RENDERS.TOOLS)("have the sizes written for $name", ({ name }) => {
		const render = toolRenders.find(name);
		if (!render) throw new Error(`No picture is listed for ${name}.`);

		const sizes = render.srcSet.split(", ").map((source) => {
			const [address, descriptor] = source.split(" ");
			const size = sizeOf(address);
			expect(`${size.width}w`).toBe(descriptor);

			return size;
		});
		const largest = sizes.reduce((widest, size) => (size.width > widest.width ? size : widest));

		expect(largest).toEqual({ width: render.width, height: render.height });
	});
});
