import { describe, expect, test } from "vitest";
import { closestTo, loadingOrder } from "./frame-order";

describe("frame order", () => {
	test("loads the ends, then coarse to fine, each frame once", () => {
		const order = loadingOrder({ frameCount: 8, strides: [4, 2, 1] });

		expect(order).toEqual([0, 7, 4, 2, 6, 1, 3, 5]);
	});

	test("stands the closest loaded frame in for a missing one", () => {
		expect(closestTo(5, { among: [0, 8, 4] })).toBe(4);
		expect(closestTo(5, { among: [] })).toBeUndefined();
	});
});
