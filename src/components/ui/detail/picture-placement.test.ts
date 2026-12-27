import { describe, expect, it } from "vitest";
import { toolRenders } from "@/lib/renders";
import { TOOL_RENDERS } from "@/lib/renders/constants";
import type { ToolRender } from "@/lib/renders/types";
import { EMPTY_PICTURE, PICTURE, PICTURE_PLACES } from "./constants";
import { PicturePlacement } from "./picture-placement";

const tools = TOOL_RENDERS.TOOLS.map(({ name }) => {
	const render = toolRenders.find(name);
	if (!render) throw new Error(`${name} has no render.`);

	return render;
});

const inHeader = (id: keyof typeof PICTURE_PLACES, shape: ConstructorParameters<typeof PicturePlacement>[0]) =>
	new PicturePlacement(shape).inHeader(PICTURE_PLACES[id]);

/** The numbers of a string that has the form of the whole pattern. Fails on any other string. */
function numbersIn(value: string, form: RegExp) {
	const numbers = form.exec(value)?.slice(1).map(Number);
	if (!numbers || numbers.some(Number.isNaN)) throw new Error(`The test cannot read "${value}".`);

	return numbers;
}

/** What the two strings beside a form come to, in pixels, in a pane of `paneWidth`. */
function leftAndWidth(render: ToolRender, paneWidth: number) {
	const style = new PicturePlacement(render).besideForm(PICTURE_PLACES[render.id].besideForm);
	const [widest, fullSize, fullPane, growth, widthLeast, factor] = numbersIn(
		style["--picture-width"],
		/^min\((\S+)px, (\S+)px \+ max\(0px, 100cqi - (\S+)px\) \* (\S+), \(100cqi - (\S+)px\) \* (\S+)\)$/,
	);
	const [least, offset] = numbersIn(
		style["--picture-left"],
		/^max\((\S+)px, 50cqi \+ (\S+)px - var\(--picture-width\) \/ 2\)$/,
	);
	const grown = fullSize + Math.max(0, paneWidth - fullPane) * growth;
	const width = Math.min(widest, grown, (paneWidth - widthLeast) * factor);

	return { left: Math.max(least, paneWidth / 2 + offset - width / 2), width };
}

/** What the three strings of a wide header come to, in pixels, in a pane of `paneWidth`. */
function rightTopAndWidth(render: ToolRender, paneWidth: number) {
	const { style } = inHeader(render.id, render);
	const [widest, widthLeast, roomShare] = numbersIn(
		style["--picture-width"],
		/^min\((\S+)px, \(100cqi - (\S+)px\) \/ (\S+)\)$/,
	);
	const offsetByWidth = /^calc\((\S+)px - var\(--picture-width\) \* (\S+)\)$/;
	const [padding, rightShare] = numbersIn(style["--picture-right"], offsetByWidth);
	const [rowTop, topShare] = numbersIn(style["--picture-top"], offsetByWidth);
	const width = Math.min(widest, (paneWidth - widthLeast) / roomShare);

	return { right: padding - width * rightShare, top: rowTop - width * topShare, width };
}

describe("PicturePlacement in a header", () => {
	it.each(tools)("draws the $id at the full width of its places", (render) => {
		const { style } = inHeader(render.id, render);
		const { header, narrowHeader } = PICTURE_PLACES[render.id];

		expect(style["--picture-width"]).toContain(`min(${header.width}px, `);
		if (narrowHeader) expect(style["--picture-narrow-width"]).toContain(`min(${narrowHeader.width}px, `);
	});

	it.each(tools)("shows the $id at full size in a 390px pane", ({ id }) => {
		const { narrowHeader } = PICTURE_PLACES[id];
		if (!narrowHeader) return;

		expect(narrowHeader.least + narrowHeader.width + narrowHeader.right).toBeLessThanOrEqual(390);
	});

	it("hangs from the right edge and shrinks before it passes the least left", () => {
		const clear = { top: 252, right: 90, bottom: 54 };
		const { style } = inHeader("drill", { width: 2000, height: 1800, clear });

		expect([style["--picture-right"], style["--picture-top"], style["--picture-width"]]).toEqual([
			"calc(40px - var(--picture-width) * 0.045)",
			"calc(20px - var(--picture-width) * 0.126)",
			"min(369px, (100cqi - 314px) / 0.955)",
		]);
		expect([style["--picture-narrow-right"], style["--picture-narrow-width"]]).toEqual([
			"-5px",
			"min(276px, 100cqi - 114px)",
		]);
	});

	it("says how far down a narrow header the picture reaches", () => {
		const { style } = inHeader("drill", { width: 2000, height: 1800 });

		expect(style["--picture-narrow-room"]).toBe("293px");
	});

	it("keeps the foot of a narrow picture where it stands at full width", () => {
		const { style } = inHeader("tape-measure", { width: 1700, height: 1700 });

		// One string for every pane, so the foot is at 306px whatever width a 390px or a 320px pane leaves.
		expect(style["--picture-narrow-top"]).toBe("calc(306px - min(214px, 100cqi - 175px) * 1)");
	});

	it.each(tools)("keeps the foot of the $id within the limit of a narrow header", (render) => {
		const { style, isInFlow } = inHeader(render.id, render);
		if (isInFlow) return;
		const foot = Number.parseInt(style["--picture-narrow-top"].replace("calc(", ""), 10);

		expect(foot).toBeLessThanOrEqual(PICTURE.LOWEST.NARROW_HEADER);
	});

	it("cuts off what stands above a narrow pane", () => {
		const { style } = inHeader("drill", { width: 2000, height: 1800 });

		expect([style["--picture-narrow-top"], style["--picture-narrow-cut"]]).toEqual([
			"calc(305px - min(276px, 100cqi - 114px) * 0.9)",
			"max(0px, -1 * var(--picture-narrow-top))",
		]);
	});

	it("sets only the socket set in the flow of a narrow pane", () => {
		const inFlow = tools.filter((render) => inHeader(render.id, render).isInFlow);

		expect(inFlow.map(({ id }) => id)).toEqual(["socket-set"]);
	});

	it("narrows a tall picture until it stops at the limit of each pane", () => {
		const { style } = inHeader("drill", { width: 1000, height: 2000 });

		// (296 - 20) / 2 and (306 - 57) / 2, rounded down. A shape without clear space divides by 1.
		expect(style["--picture-width"]).toBe("min(138px, (100cqi - 314px) / 1)");
		expect(style["--picture-narrow-width"]).toBe("min(124px, 100cqi - 114px)");
	});

	it("never draws a flat picture wider than its place", () => {
		const { style } = inHeader("sander", { width: 3000, height: 500 });

		expect(style["--picture-width"]).toBe("min(438px, (100cqi - 358px) / 1)");
	});

	it.each(tools)("ends the $id where the content of a wide pane ends", (render) => {
		const { clear } = render;
		const { least, top: rowTop, width: rowWidth } = PICTURE_PLACES[render.id].header;
		expect(rowTop).toBeGreaterThanOrEqual(20);

		for (const paneWidth of [640, 664, 824, 1064, 1466, 1944]) {
			const { right, top, width } = rightTopAndWidth(render, paneWidth);
			// Pixels of the pane to one pixel of the file.
			const scale = width / render.width;

			expect(right + clear.right * scale).toBeCloseTo(PICTURE.WIDE_PANE_PADDING, 1);
			expect(top + clear.top * scale).toBeCloseTo(rowTop, 1);
			expect(top + (render.height - clear.bottom) * scale).toBeLessThanOrEqual(PICTURE.LOWEST.HEADER);
			// The shares are rounded to four digits, which moves the left edge by less than 0.05px.
			expect(paneWidth - right - width).toBeGreaterThanOrEqual(least - 0.05);
		}
		expect(rightTopAndWidth(render, 1944).width).toBe(rowWidth);
	});
});

describe("PicturePlacement beside a form", () => {
	it("shrinks with the room the form leaves", () => {
		const placement = new PicturePlacement({ width: 2000, height: 1800 });
		const style = placement.besideForm(PICTURE_PLACES.drill.besideForm);

		expect(style).toEqual({
			"--picture-left": "max(277px, 50cqi + 150px - var(--picture-width) / 2)",
			"--picture-top": "40px",
			"--picture-width": "min(720px, 714px + max(0px, 100cqi - 824px) * 0.35, (100cqi - 277px) * 1.305)",
		});
	});

	it("narrows a tall picture until it stops at the limit", () => {
		const placement = new PicturePlacement({ width: 1000, height: 2000 });
		const style = placement.besideForm(PICTURE_PLACES.drill.besideForm);
		const width = (PICTURE.LOWEST.BESIDE_FORM - PICTURE_PLACES.drill.besideForm.top) / 2;

		expect(style["--picture-width"]).toBe(
			`min(${width}px, ${width}px + max(0px, 100cqi - 824px) * 0.35, (100cqi - 277px) * 1.305)`,
		);
	});

	it("places the empty circle", () => {
		const shape = { width: EMPTY_PICTURE.SIZE, height: EMPTY_PICTURE.SIZE };

		expect(new PicturePlacement(shape).besideForm(EMPTY_PICTURE.SPOT, { inset: 0 })).toEqual({
			"--picture-left": "max(428px, 50cqi + 190px - var(--picture-width) / 2)",
			"--picture-top": "176px",
			"--picture-width": "min(480px, 480px + max(0px, 100cqi - 824px) * 0.35, (100cqi - 428px) * 1.212)",
		});
	});

	it.each(tools)("keeps the $id where its row puts it in a pane up to full size", (render) => {
		const { least, width } = PICTURE_PLACES[render.id].besideForm;
		const factor = Number((width / (PICTURE.FULL_SIZE_PANE - least)).toFixed(3));

		for (const paneWidth of [664, PICTURE.FULL_SIZE_PANE]) {
			const picture = leftAndWidth(render, paneWidth);

			// The factor is rounded, so the middle can pass `least` by a fraction of a pixel.
			expect(picture.left).toBeCloseTo(least, 0);
			expect(picture.width).toBeCloseTo(Math.min(width, (paneWidth - least) * factor));
		}
	});

	it.each(tools)("stands the $id in the middle of the free room of a wide pane", (render) => {
		for (const paneWidth of [1466, 1944]) {
			const { left, width } = leftAndWidth(render, paneWidth);
			const leftInPane = left + PICTURE.WIDE_PANE_PADDING;

			expect(leftInPane - PICTURE.FORM_END).toBeCloseTo(paneWidth - leftInPane - width, 1);
		}
	});

	it.each(tools)("stops the $id growing in a very wide pane", (render) => {
		const { top, width: rowWidth } = PICTURE_PLACES[render.id].besideForm;
		const { width } = leftAndWidth(render, 3000);

		expect(width).toBeLessThanOrEqual(Math.max(rowWidth, render.width / 2));
		expect(top + (width * render.height) / render.width).toBeLessThanOrEqual(PICTURE.LOWEST.BESIDE_FORM);
	});

	it.each([
		["Wheelbarrow", 720],
		["Orbital sander", 700],
		["Stepladder", 565],
	])("draws the %s no wider than %dpx", (name, cap) => {
		const render = toolRenders.find(name);
		if (!render) throw new Error(`${name} has no render.`);

		expect(leftAndWidth(render, 3000).width).toBe(cap);
	});
});
