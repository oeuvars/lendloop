import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TOOL } from "../shared/constants";
import { api, internal } from "./_generated/api";
import { World } from "./testing/world.fixture";

let world: World;

beforeEach(async () => {
	world = await World.make();
});

afterEach(() => {
	world.end();
});

async function board() {
	return await world.t.run(async (ctx) => ({
		users: await ctx.db.query("users").collect(),
		tools: await ctx.db.query("tools").collect(),
		loans: await ctx.db.query("loans").collect(),
		notifications: await ctx.db.query("notifications").collect(),
	}));
}

async function scheduled() {
	return await world.t.run(async (ctx) =>
		ctx.db.system.query("_scheduled_functions").collect(),
	);
}

describe("seed.fill", () => {
	it("fills the board with neighbors, listings in every category and every loan state", async () => {
		await world.t.mutation(internal.seed.fill, {});

		const { users, tools, loans } = await board();
		expect(users).toHaveLength(5);
		expect(users.filter((user) => user.role === "admin")).toHaveLength(1);
		expect(users.filter((user) => user.isTrustedLender)).toHaveLength(1);
		expect(users.every((user) => user.email.endsWith("@example.com"))).toBe(true);
		expect(users.some((user) => user.tokenIdentifier.startsWith("https://"))).toBe(false);
		expect(tools).toHaveLength(23);
		expect(new Set(tools.map((tool) => tool.category))).toEqual(new Set(TOOL.CATEGORIES));

		const today = world.day(0);
		const approved = loans.filter((loan) => loan.status === "approved");
		expect(approved.some((loan) => loan.startDate > today)).toBe(true);
		expect(approved.some((loan) => loan.startDate <= today && loan.endDate >= today)).toBe(true);
		expect(approved.filter((loan) => loan.endDate < today).map((loan) => loan.endDate)).toEqual([
			world.day(-3),
		]);
		expect(new Set(loans.map((loan) => loan.status))).toEqual(
			new Set(["requested", "approved", "returned", "declined", "cancelled", "expired"]),
		);
	});

	it("opens the board on a mix, with every category among the newest listings", async () => {
		await world.t.mutation(internal.seed.fill, {});
		const visitor = await world.join({ firstName: "Vera" });

		const { page } = await visitor.client.query(api.tools.list, {
			paginationOpts: { numItems: TOOL.CATEGORIES.length, cursor: null },
		});

		expect(new Set(page.map((tool) => tool.category))).toEqual(new Set(TOOL.CATEGORIES));
	});

	it("writes loans that obey the rules", async () => {
		await world.t.mutation(internal.seed.fill, {});

		const { tools, loans } = await board();
		for (const loan of loans) {
			const tool = tools.find((candidate) => candidate._id === loan.toolId);
			expect(loan.lenderId).toBe(tool?.ownerId);
			expect(loan.borrowerId).not.toBe(loan.lenderId);
			expect(loan.startDate <= loan.endDate).toBe(true);
		}
		const approved = loans.filter((loan) => loan.status === "approved");
		for (const [position, loan] of approved.entries()) {
			const clashes = approved
				.slice(position + 1)
				.filter(
					(other) =>
						other.toolId === loan.toolId &&
						other.startDate <= loan.endDate &&
						loan.startDate <= other.endDate,
				);
			expect(clashes).toEqual([]);
		}
	});

	it("leaves nothing for the sweep to send", async () => {
		await world.t.mutation(internal.seed.fill, {});
		const before = (await board()).notifications;

		expect(new Set(before.map((row) => row.status))).toEqual(
			new Set(["sent", "unconfirmed", "dead"]),
		);
		expect(before.filter((row) => row.status === "unconfirmed")).toHaveLength(1);
		expect(before.filter((row) => row.status === "dead")).toHaveLength(1);
		for (const row of before) {
			expect(row.nextAttemptAt).toBeUndefined();
			expect(row.key).toMatch(
				row.kind === "loan.overdue"
					? new RegExp(`^reminder:${row.loanId}:\\d{4}-\\d{2}-\\d{2}$`)
					: new RegExp(`^event:${row._id}$`),
			);
		}
		expect(await scheduled()).toEqual([]);

		await world.t.mutation(internal.automation.sweep, {});

		expect(await scheduled()).toEqual([]);
		await world.advance(0);
		expect(world.fetch).not.toHaveBeenCalled();
		expect((await board()).notifications).toEqual(before);
	});

	it("fills a deployment whose day the cron has already stored", async () => {
		await world.t.mutation(internal.day.advance, {});

		await world.t.mutation(internal.seed.fill, {});

		expect((await board()).tools).toHaveLength(23);
	});

	it("refuses a second run and writes nothing", async () => {
		await world.t.mutation(internal.seed.fill, {});
		const before = await board();

		await expect(world.t.mutation(internal.seed.fill, {})).rejects.toThrow("empty deployment");

		expect(await board()).toEqual(before);
	});

	it("refuses a deployment that someone has signed in to", async () => {
		await world.join({ firstName: "Grace" });

		await expect(world.t.mutation(internal.seed.fill, {})).rejects.toThrow("empty deployment");

		const { users, tools, loans } = await board();
		expect([users.length, tools.length, loans.length]).toEqual([1, 0, 0]);
	});
});
