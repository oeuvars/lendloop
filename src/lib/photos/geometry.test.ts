import { describe, expect, it } from "vitest";
import { PHOTO } from "../../../shared/constants";
import { PhotoGeometry } from "./geometry";

const geometry = new PhotoGeometry();

describe("PhotoGeometry.largeSizeOf", () => {
	it.each([
		[{ width: 4032, height: 3024 }, { width: 1200, height: 900 }],
		[{ width: 3024, height: 4032 }, { width: 900, height: 1200 }],
		[{ width: 5000, height: 5000 }, { width: 1200, height: 1200 }],
		[{ width: PHOTO.LARGE_MAX_EDGE, height: 700 }, { width: 1200, height: 700 }],
	])("bounds the longest edge of %o", (original, size) => {
		expect(geometry.largeSizeOf(original)).toEqual(size);
	});

	it("never makes a picture larger", () => {
		expect(geometry.largeSizeOf({ width: 320, height: 200 })).toEqual({ width: 320, height: 200 });
	});

	it("rounds to whole pixels and keeps at least one", () => {
		expect(geometry.largeSizeOf({ width: 1999, height: 1000 })).toEqual({ width: 1200, height: 600 });
		expect(geometry.largeSizeOf({ width: 20_000, height: 3 })).toEqual({ width: 1200, height: 1 });
	});
});

describe("PhotoGeometry.middleSquareOf", () => {
	it("cuts the sides of a wide picture alike", () => {
		expect(geometry.middleSquareOf({ width: 1600, height: 900 })).toEqual({
			left: 350,
			top: 0,
			width: 900,
			height: 900,
		});
	});

	it("cuts the top and foot of a tall one, to whole pixels", () => {
		expect(geometry.middleSquareOf({ width: 900, height: 1601 })).toEqual({
			left: 0,
			top: 350,
			width: 900,
			height: 900,
		});
	});
});

describe("PhotoGeometry.smallSizeOf", () => {
	it("bounds the square", () => {
		expect(geometry.smallSizeOf({ width: 4032, height: 3024 })).toEqual({
			width: PHOTO.SMALL_MAX_EDGE,
			height: PHOTO.SMALL_MAX_EDGE,
		});
	});

	it("never makes a picture larger", () => {
		expect(geometry.smallSizeOf({ width: 400, height: 120 })).toEqual({ width: 120, height: 120 });
	});
});
