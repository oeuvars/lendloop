import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { Loans } from "./model/loans";
import { TEST_WORLD } from "./testing/constants";
import type { Member } from "./testing/types";
import { publicFunctions, World } from "./testing/world.fixture";

let world: World;
let lender: Member;
let borrower: Member;

beforeEach(async () => {
	world = await World.make();
	lender = await world.join({ firstName: "Lena" });
	borrower = await world.join({ firstName: "Bea" });
});

afterEach(() => {
	vi.restoreAllMocks();
	world.end();
});

/** The cron's check. */
function tick(): Promise<null> {
	return world.t.mutation(internal.day.advance, {});
}

function moveClock(to: string): void {
	vi.setSystemTime(new Date(to));
}

/** Everything a check may write. */
async function stored() {
	return await world.t.run(async (ctx) => ({
		days: await ctx.db.query("communityDay").collect(),
		loans: await ctx.db.query("loans").collect(),
		notifications: await ctx.db.query("notifications").collect(),
	}));
}

/** A request the lender has not answered, on a tool of its own. */
async function unanswered({ startsIn }: { startsIn: number }): Promise<Id<"loans">> {
	const toolId = await world.list(lender);
	return await world.lend({
		toolId,
		lender,
		borrower,
		startsIn,
		endsIn: startsIn + 1,
		status: "requested",
	});
}

describe("day.advance", () => {
	it("stores the community date in an empty table", async () => {
		expect((await stored()).days).toEqual([]);

		await tick();

		expect((await stored()).days).toMatchObject([{ date: "2027-01-04" }]);
	});

	it.each([TEST_WORLD.NOW, TEST_WORLD.LAST_MINUTE])(
		"writes nothing on a later check of the same day, at %s",
		async (at) => {
			await tick();
			// Already past its start date, so an expiry that ran again would take it.
			await unanswered({ startsIn: -1 });
			const before = await stored();
			moveClock(at);

			await tick();

			expect(await stored()).toEqual(before);
		},
	);

	it("turns the day once after midnight and expires what went unanswered", async () => {
		await tick();
		const loanId = await unanswered({ startsIn: 0 });
		const [day] = (await stored()).days;
		moveClock(TEST_WORLD.MIDNIGHT);

		await tick();

		expect((await stored()).days).toEqual([{ ...day, date: "2027-01-05" }]);
		expect((await world.loan(loanId)).status).toBe("expired");
		expect(await world.notifications(loanId)).toMatchObject([
			{ kind: "loan.expired", recipientId: borrower.userId, status: "queued" },
		]);
		const after = await stored();

		await tick();

		expect(await stored()).toEqual(after);
	});

	it("leaves the day where it was when the expiry fails, and tries again", async () => {
		await tick();
		const loanId = await unanswered({ startsIn: 0 });
		const before = await stored();
		moveClock(TEST_WORLD.MIDNIGHT);
		vi.spyOn(Loans.prototype, "expireUnanswered").mockRejectedValueOnce(
			new Error("expiry failed"),
		);

		await expect(tick()).rejects.toThrow("expiry failed");
		expect(await stored()).toEqual(before);

		await tick();

		expect((await stored()).days).toMatchObject([{ date: "2027-01-05" }]);
		expect((await world.loan(loanId)).status).toBe("expired");
	});

	it("shows a loan that starts tomorrow as out once midnight has passed", async () => {
		const toolId = await world.list(lender);
		await world.lend({ toolId, lender, borrower, startsIn: 1, endsIn: 2 });
		await tick();
		expect(await world.t.query(api.catalog.listed, {})).toMatchObject([{ isOnLoan: false }]);
		moveClock(TEST_WORLD.MIDNIGHT);

		await tick();

		expect(await world.t.query(api.catalog.listed, {})).toMatchObject([{ isOnLoan: true }]);
	});
});

/**
 * `convex-test` has no subscriptions, so this checks what a subscription rests
 * on: the query reads the day's table.
 */
describe("every registered query", () => {
	const page = { numItems: 10, cursor: null };
	const queries: Record<string, (admin: Member, toolId: Id<"tools">) => Promise<unknown>> = {
		"admin:automationHealth": ({ client }) => client.query(api.admin.automationHealth, {}),
		"admin:lenders": ({ client }) => client.query(api.admin.lenders, {}),
		"admin:listedBy": ({ client, userId }) => client.query(api.admin.listedBy, { userId }),
		"admin:listing": ({ client }, toolId) => client.query(api.admin.listing, { toolId }),
		"admin:loans": ({ client }) => client.query(api.admin.loans, { paginationOpts: page }),
		"catalog:listed": ({ client }) => client.query(api.catalog.listed, {}),
		"loans:incoming": ({ client }) => client.query(api.loans.incoming, {}),
		"loans:mine": ({ client }) => client.query(api.loans.mine, {}),
		"photos:isAvailable": ({ client }) => client.query(api.photos.isAvailable, {}),
		"tools:detail": ({ client }, toolId) => client.query(api.tools.detail, { toolId }),
		"tools:freeBetween": ({ client }) =>
			client.query(api.tools.freeBetween, { startDate: world.day(1), endDate: world.day(2) }),
		"tools:list": ({ client }) => client.query(api.tools.list, { paginationOpts: page }),
		"tools:mine": ({ client }) => client.query(api.tools.mine, {}),
		"users:me": ({ client }) => client.query(api.users.me, {}),
	};

	it("has a case here", async () => {
		const registered = (await publicFunctions())
			.filter((found) => !found.isMutation)
			.map((found) => found.name);

		expect(Object.keys(queries).sort()).toEqual(registered.sort());
	});

	it.each(Object.keys(queries))("reads the community day: %s", async (name) => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const admin = await world.join({ firstName: "Ana", role: "admin" });
		const toolId = await world.list(lender);
		await expect(queries[name](admin, toolId)).resolves.not.toBeUndefined();

		// A second row breaks `unique()`, so from here only a query that reads the table fails.
		await world.t.run(async (ctx) => {
			await ctx.db.insert("communityDay", { date: world.day(0) });
			await ctx.db.insert("communityDay", { date: world.day(0) });
		});

		await expect(queries[name](admin, toolId)).rejects.toThrow("unique()");
	});
});
