import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import type { ToolSummary } from "../../../shared/types";
import { FreeTools } from "./free-tools";

/** A neighbor's tool that is in. Its name has no studio picture unless `changes` gives it one. */
function makeTool(id: string, changes: Partial<ToolSummary> = {}): ToolSummary {
	return {
		toolId: id as Id<"tools">,
		name: `Thing ${id}`,
		category: "other",
		condition: "good",
		description: "",
		isOnLoan: false,
		dueDate: null,
		isOwn: false,
		lender: { firstName: "Ada", lastInitial: "N", isTrustedLender: false },
		photo: null,
		...changes,
	};
}

describe("FreeTools", () => {
	const free = new FreeTools();
	const ids = ["a", "b", "c", "d", "e", "f", "g", "h"];
	const shed = ids.map((id) => makeTool(id));
	const read = (tools: ToolSummary[], date = "2027-01-08") =>
		free
			.on(date, { tools })
			.map(({ toolId }) => toolId)
			.join(" ");
	const changed = (changes: Record<string, Partial<ToolSummary>>) =>
		ids.map((id) => makeTool(id, changes[id]));

	it("holds one order all day, however the list arrives", () => {
		expect(read(shed)).toBe("d e f g a b c h");
		expect(read([...shed].reverse())).toBe("d e f g a b c h");
	});

	it("takes another order on another day", () => {
		expect(read(shed, "2027-01-09")).toBe("h e d g f a c b");
	});

	it("keeps the order of the others when a tool leaves", () => {
		expect(read(shed.filter(({ toolId }) => toolId !== "f"))).toBe("d e g a b c h");
	});

	it("leaves out a tool that is out and one of the person's own", () => {
		expect(read(changed({ d: { isOnLoan: true }, e: { isOwn: true } }))).toBe("f g a b c h");
	});

	it("leads with the first tool that has a picture", () => {
		const photo = { large: "https://photos.test/large", small: "https://photos.test/small", width: 4, height: 3 };

		expect(read(changed({ b: { name: "Jigsaw" } }))).toBe("b d e f g a c h");
		expect(read(changed({ b: { name: "Jigsaw" }, f: { photo } }))).toBe("f d e g a b c h");
	});
});
