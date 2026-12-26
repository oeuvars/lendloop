import { describe, expect, it } from "vitest";
import { PHOTO_PLACES, PICTURE } from "./constants";
import { PhotoPlacement } from "./photo-placement";

const inHeader = (width: number, height: number) => new PhotoPlacement({ width, height }).inHeader();
const besideForm = (width: number, height: number) => new PhotoPlacement({ width, height }).besideForm();

/** What the two strings beside a form come to in a pane of `paneWidth`, from the edges of its content. */
function edgesAndWidth(width: number, height: number, paneWidth: number) {
	const style = besideForm(width, height);
	const contentWidth = paneWidth - 2 * PICTURE.WIDE_PANE_PADDING;
	const numbersIn = (value: string, form: RegExp) => {
		const numbers = form.exec(value)?.slice(1).map(Number);
		if (!numbers || numbers.some(Number.isNaN)) throw new Error(`The test cannot read "${value}".`);

		return numbers;
	};
	const [widest, widthLeast] = numbersIn(style["--picture-width"], /^min\((\S+)px, 100% - (\S+)px\)$/);
	const [rightLeast] = numbersIn(
		style["--picture-right"],
		/^calc\(\(100% - (\S+)px - var\(--picture-width\)\) \/ 2\)$/,
	);
	const drawn = Math.min(widest, contentWidth - widthLeast);
	const right = (contentWidth - rightLeast - drawn) / 2;

	return { left: contentWidth - right - drawn, right, width: drawn };
}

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
		expect(besideForm(width, height)).toEqual({
			"--picture-right": "calc((100% - 388px - var(--picture-width)) / 2)",
			"--picture-width": drawn,
		});
	});

	it.each([664, 824])("fills the room the form leaves in a pane of %i", (paneWidth) => {
		const { left, right } = edgesAndWidth(1200, 800, paneWidth);

		expect(right).toBe(0);
		expect(left).toBe(PHOTO_PLACES.BESIDE_FORM.LEAST_LEFT);
	});

	it.each([
		[1200, 800, 560],
		[900, 1200, 420],
		[675, 1200, 315],
	])("stands a %i by %i photo in the middle of the room of a wide pane", (width, height, drawn) => {
		for (const paneWidth of [1466, 1944]) {
			const photo = edgesAndWidth(width, height, paneWidth);

			expect(photo.width).toBe(drawn);
			expect(photo.left - PHOTO_PLACES.BESIDE_FORM.LEAST_LEFT).toBe(photo.right);
		}
	});
});
