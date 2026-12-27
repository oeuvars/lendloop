import { describe, expect, it } from "vitest";
import { TOOL } from "../../../shared/constants";
import { ToolRenders } from "./index";

describe("ToolRenders", () => {
	const renders = new ToolRenders();

	it.each([
		["Cordless drill", "drill"],
		["Orbital sander", "sander"],
		["Socket set", "socket-set"],
		["Tape measure", "tape-measure"],
		["Work torch", "torch"],
		["Wheelbarrow", "wheelbarrow"],
		["Trolley jack", "trolley-jack"],
		["Cool box", "cool-box"],
		["Preserving pan", "preserving-pan"],
		["Stepladder", "stepladder"],
		["Extension ladder", "extension-ladder"],
		["Roof ladder", "roof-ladder"],
		["Car ramps", "car-ramps"],
		["Two-person tent", "tent"],
		["Watering can", "watering-can"],
		["Jigsaw", "jigsaw"],
		["Circular saw", "circular-saw"],
		["Hedge trimmer", "hedge-trimmer"],
		["Pressure washer", "pressure-washer"],
		["Carpet cleaner", "carpet-cleaner"],
		["Stand mixer", "stand-mixer"],
		["Pasta machine", "pasta-machine"],
		["Camp stove", "camp-stove"],
		["Claw hammer", "claw-hammer"],
		["Hand plane", "hand-plane"],
		["  cordless DRILL ", "drill"],
	])("finds %j", (name, id) => {
		expect(renders.find(name)?.id).toBe(id);
	});

	it.each(["", "Leaf blower", "Cordless drills", "Cordless  drill", "constructor"])("has none for %j", (name) => {
		expect(renders.find(name)).toBeNull();
	});

	it("lists every width of a tool", () => {
		expect(renders.find("Socket set")).toEqual({
			id: "socket-set",
			src: "/renders/socket-set/still-1100.webp",
			srcSet: [56, 112, 224, 1100, 2200]
				.map((width) => `/renders/socket-set/still-${width}.webp ${width}w`)
				.join(", "),
			width: 2200,
			height: 916,
			clear: { top: 28, right: 66, bottom: 28 },
		});
	});

	it.each([
		["power-tools", "jigsaw"],
		["hand-tools", "claw-hammer"],
		["garden", "wheelbarrow"],
		["kitchen", "pasta-machine"],
		["camping", "tent"],
		["cleaning", "pressure-washer"],
		["automotive", "car-ramps"],
		["other", "extension-ladder"],
	] as const)("stands %s by the picture of %s", (category, id) => {
		expect(renders.ofCategory(category).id).toBe(id);
	});

	it("has a picture for every category", () => {
		for (const category of TOOL.CATEGORIES) expect(renders.ofCategory(category)).toBeTruthy();
	});
});
