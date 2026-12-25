import { describe, expect, it } from "vitest";
import { toolRenders } from "@/lib/renders";
import { TOOL_RENDERS } from "@/lib/renders/constants";
import { EMPTY_PICTURE, PICTURE, PICTURE_PLACES } from "./constants";
import { PicturePlacement } from "./picture-placement";

const tools = TOOL_RENDERS.TOOLS.map(({ name }) => {
	const render = toolRenders.find(name);
	if (!render) throw new Error(`${name} has no render.`);

	return render;
});

const inHeader = (id: keyof typeof PICTURE_PLACES, shape: { width: number; height: number }) =>
	new PicturePlacement(shape).inHeader(PICTURE_PLACES[id]);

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
		const { style } = inHeader("drill", { width: 2000, height: 1800 });

		expect([style["--picture-right"], style["--picture-width"]]).toEqual([
			"-27px",
			"min(425px, 100cqi - 247px)",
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

	it("cuts off what stands above the pane", () => {
		const { style } = inHeader("drill", { width: 2000, height: 1800 });

		expect([style["--picture-top"], style["--picture-cut"]]).toEqual(["-77px", "77px"]);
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

		// (306 - -77) / 2 and (306 - 57) / 2, rounded down.
		expect(style["--picture-width"]).toBe("min(191px, 100cqi - 247px)");
		expect(style["--picture-narrow-width"]).toBe("min(124px, 100cqi - 114px)");
	});

	it("never draws a flat picture wider than its place", () => {
		const { style } = inHeader("sander", { width: 3000, height: 500 });

		expect(style["--picture-width"]).toBe("min(438px, 100cqi - 318px)");
	});
});

describe("PicturePlacement beside a form", () => {
	it("shrinks with the room the form leaves", () => {
		const placement = new PicturePlacement({ width: 2000, height: 1800 });
		const style = placement.besideForm(PICTURE_PLACES.drill.besideForm);

		expect(style).toEqual({
			"--picture-left": "max(277px, 100cqi - 547px)",
			"--picture-top": "40px",
			"--picture-width": "min(714px, (100cqi - 277px) * 1.305)",
		});
	});

	it("narrows a tall picture until it stops at the limit", () => {
		const placement = new PicturePlacement({ width: 1000, height: 2000 });
		const style = placement.besideForm(PICTURE_PLACES.drill.besideForm);
		const width = (PICTURE.LOWEST.BESIDE_FORM - PICTURE_PLACES.drill.besideForm.top) / 2;

		expect(style["--picture-width"]).toBe(`min(${width}px, (100cqi - 277px) * 1.305)`);
	});

	it("places the empty circle", () => {
		const shape = { width: EMPTY_PICTURE.SIZE, height: EMPTY_PICTURE.SIZE };

		expect(new PicturePlacement(shape).besideForm(EMPTY_PICTURE.SPOT)).toEqual({
			"--picture-left": "max(428px, 100cqi - 396px)",
			"--picture-top": "176px",
			"--picture-width": "min(480px, (100cqi - 428px) * 1.212)",
		});
	});
});
