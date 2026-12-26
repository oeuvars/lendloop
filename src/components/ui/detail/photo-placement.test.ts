import { describe, expect, it } from "vitest";
import { PHOTO_PLACES } from "./constants";
import { PhotoPlacement } from "./photo-placement";

const inHeader = (width: number, height: number) => new PhotoPlacement({ width, height }).inHeader();
const besideForm = (width: number, height: number) => new PhotoPlacement({ width, height }).besideForm();

describe("PhotoPlacement in a header", () => {
	it("stands clear of the top and the right edge, and keeps off the text", () => {
		const style = inHeader(1200, 600);

		expect([style["--picture-top"], style["--picture-right"], style["--picture-width"]]).toEqual([
			"40px",
			"40px",
			"min(392px, 100cqi - 432px)",
		]);
	});

	it.each([
		[1200, 900],
		[1200, 1200],
		[900, 1200],
		[1199, 1200],
	])("draws a %i by %i photo no higher than its place allows", (width, height) => {
		const drawn = Number(/min\((\d+)px/.exec(inHeader(width, height)["--picture-width"])?.[1]);

		expect((drawn * height) / width).toBeLessThanOrEqual(PHOTO_PLACES.HEADER.TALLEST);
	});

	it("ends the highest photo at 282, which leaves 24 under it", () => {
		const { TOP, TALLEST } = PHOTO_PLACES.HEADER;

		expect(TOP + TALLEST).toBe(282);
		expect(inHeader(1200, 1200)["--picture-width"]).toBe("min(242px, 100cqi - 432px)");
	});

	it.each([
		[900, 1200, "240px", "344px"],
		[1200, 1200, "320px", "344px"],
		[1200, 764, "480px", "330px"],
		[1200, 796, "480px", "343px"],
		[1200, 408, "480px", "266px"],
		[200, 100, "200px", "266px"],
	])("draws a %i by %i photo larger in a roomy pane, over a header that holds it", (width, height, drawn, header) => {
		const style = inHeader(width, height);

		expect([style["--picture-roomy-width"], style["--picture-roomy-header-height"]]).toEqual([drawn, header]);
	});

	it("is as wide as the text in a narrow pane, and no higher than 320", () => {
		expect(inHeader(1200, 900)["--picture-narrow-width"]).toBe("min(426px, 100%)");
		expect(inHeader(900, 1200)["--picture-narrow-width"]).toBe("min(240px, 100%)");
	});

	it("is never drawn wider than its file", () => {
		const style = inHeader(200, 100);

		expect(style["--picture-width"]).toBe("min(200px, 100cqi - 432px)");
		expect(style["--picture-narrow-width"]).toBe("min(200px, 100%)");
	});
});

describe("PhotoPlacement beside a form", () => {
	it.each([
		[1200, 800, "min(560px, 100% - 388px)"],
		[900, 1200, "min(420px, 100% - 388px)"],
		[300, 200, "min(300px, 100% - 388px)"],
	])("bounds a %i by %i photo", (width, height, drawn) => {
		expect(besideForm(width, height)).toEqual({ "--picture-width": drawn });
	});
});
