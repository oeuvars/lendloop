import { describe, expect, it } from "vitest";
import { ToolRenders } from "./index";

describe("ToolRenders", () => {
	const renders = new ToolRenders();

	it.each([
		["Cordless drill", "drill"],
		["Orbital sander", "sander"],
		["Socket set", "socket-set"],
		["Tape measure", "tape-measure"],
		["Work torch", "torch"],
		["  cordless DRILL ", "drill"],
	])("finds %j", (name, id) => {
		expect(renders.find(name)?.id).toBe(id);
	});

	it.each(["", "Stepladder", "Cordless drills", "Cordless  drill", "constructor"])("has none for %j", (name) => {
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
		});
	});
});
