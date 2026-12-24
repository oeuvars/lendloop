import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import { World } from "./testing/world.fixture";

let world: World;

beforeEach(async () => {
	world = await World.make();
});

afterEach(() => {
	world.end();
});

describe("the public catalog", () => {
	it("gives an anonymous visitor the name, the category and whether it is out", async () => {
		const lender = await world.join({ firstName: "Lena" });
		const borrower = await world.join({ firstName: "Bo" });
		const toolId = await world.list(lender, { description: "Behind the shed." });
		await world.lend({ toolId, lender, borrower, startsIn: 0, endsIn: 2 });

		const listed = await world.t.query(api.catalog.listed, {});

		expect(listed).toEqual([{ name: "Cordless drill", category: "power-tools", isOnLoan: true }]);
		expect(Object.keys(listed[0]).sort()).toEqual(["category", "isOnLoan", "name"]);
	});

	it("leaves removed tools out", async () => {
		const lender = await world.join({ firstName: "Lena" });
		await world.list(lender, { isListed: false, removedBy: "owner" });

		expect(await world.t.query(api.catalog.listed, {})).toEqual([]);
	});

	it("keeps a category with one tool beside one with 70", async () => {
		const lender = await world.join({ firstName: "Lena" });
		// The oldest listing of all, so a plain newest 60 would drop it.
		await world.list(lender, { name: "Leaf rake", category: "garden" });
		for (let number = 0; number < 70; number++) {
			await world.list(lender, { name: `Drill ${number}` });
		}

		const listed = await world.t.query(api.catalog.listed, {});

		// The newest 59 drills, then the rake: categories keep their declared order.
		expect(listed.map((tool) => tool.name)).toEqual([
			...Array.from({ length: 59 }, (_, index) => `Drill ${69 - index}`),
			"Leaf rake",
		]);
	});

	it("shares 60 places evenly between busy categories", async () => {
		const lender = await world.join({ firstName: "Lena" });
		for (const category of ["kitchen", "hand-tools"] as const) {
			for (let number = 0; number < 40; number++) {
				await world.list(lender, { category });
			}
		}

		const listed = await world.t.query(api.catalog.listed, {});

		expect(listed.map((tool) => tool.category)).toEqual([
			...Array<string>(30).fill("hand-tools"),
			...Array<string>(30).fill("kitchen"),
		]);
	});
});
