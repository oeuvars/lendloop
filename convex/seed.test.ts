import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TOOL } from "../shared/constants";
import type { Role } from "../shared/types";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { DEMO_NEIGHBORS, DEMO_TOOLS } from "./model/demo/constants";
import type { Member } from "./testing/types";
import { World, publicFunctions } from "./testing/world.fixture";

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

async function users() {
	return (await board()).users;
}

async function userRow(userId: Id<"users">) {
	const user = await world.t.run(async (ctx) => ctx.db.get(userId));
	if (!user) throw new Error(`No user ${userId}`);
	return user;
}

async function neighborRow(firstName: string) {
	const person = DEMO_NEIGHBORS.PEOPLE.find((candidate) => candidate.firstName === firstName);
	const user = (await users()).find((row) => row.tokenIdentifier === person?.tokenIdentifier);
	if (!user) throw new Error(`No neighbor ${firstName}`);
	return user;
}

/** A test account with one listing of its own. */
async function joinTestAccount({
	firstName = "Wizard",
	email = "wizard+clerk_test@anurag.gg",
	role,
}: { firstName?: string; email?: string; role?: Role } = {}) {
	const account = await world.join({ firstName, email, role });
	await world.list(account, { name: "Tile cutter" });
	return account;
}

/** The seed needs an empty deployment, so the account joins after it. */
async function fillAndJoin({ role }: { role?: Role } = {}) {
	await world.t.mutation(internal.seed.fill, {});
	return await joinTestAccount({ role });
}

async function standIn({ account, for: name }: { account: { email: string }; for: string }) {
	await world.t.mutation(internal.seed.standIn, { email: account.email, for: name });
}

async function standDown(name: string) {
	await world.t.mutation(internal.seed.standDown, { for: name });
}

async function listingNames({ client }: Member) {
	return (await client.query(api.tools.mine, {})).map((tool) => tool.name).sort();
}

async function incomingNames({ client }: Member) {
	return (await client.query(api.loans.incoming, {})).map((loan) => loan.tool.name).sort();
}

async function borrowedNames({ client }: Member) {
	return (await client.query(api.loans.mine, {})).map((loan) => loan.tool.name).sort();
}

function demoListings(owner: string) {
	return DEMO_TOOLS.LISTINGS.filter((listing) => listing.owner === owner)
		.map((listing): string => listing.name)
		.sort();
}

describe("seed.fill", () => {
	it("fills the board with neighbors, listings in every category and every loan state", async () => {
		await world.t.mutation(internal.seed.fill, {});

		const { users, tools, loans } = await board();
		expect(users).toHaveLength(5);
		expect(users.filter((user) => user.role === "admin")).toHaveLength(1);
		expect(users.filter((user) => user.isTrustedLender)).toHaveLength(1);
		expect(users.every((user) => user.email.endsWith("@anurag.gg"))).toBe(true);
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

describe("seed.standIn", () => {
	it("shows the account the neighbor's tools, loans and badge and not its own listing", async () => {
		const account = await fillAndJoin();

		await standIn({ account, for: "Barbarian" });

		expect(await listingNames(account)).toEqual(demoListings("Barbarian"));
		expect(await incomingNames(account)).toEqual([
			"Cordless drill",
			"Jigsaw",
			"Two-person tent",
			"Wheelbarrow",
		]);
		expect(await borrowedNames(account)).toEqual([]);
		expect(await account.client.query(api.users.me, {})).toEqual({
			firstName: "Barbarian",
			lastInitial: "K",
			email: "barbarian.king@anurag.gg",
			role: "user",
			isTrustedLender: true,
		});
	});

	it("still does after users.ensure, which adds no row and leaves role and badge alone", async () => {
		const account = await fillAndJoin();
		await standIn({ account, for: "Barbarian" });
		const count = (await users()).length;

		await account.client.mutation(api.users.ensure, {});

		expect(await users()).toHaveLength(count);
		expect(await listingNames(account)).toEqual(demoListings("Barbarian"));
		expect(await account.client.query(api.users.me, {})).toEqual({
			firstName: "Wizard",
			lastInitial: "T",
			email: account.email,
			role: "user",
			isTrustedLender: true,
		});
	});

	it("moves the account's token to the neighbor's row and parks the account's row", async () => {
		const account = await fillAndJoin();
		const { tokenIdentifier } = await userRow(account.userId);
		const barbarian = await neighborRow("Barbarian");

		await standIn({ account, for: "Barbarian" });

		expect((await userRow(barbarian._id)).tokenIdentifier).toBe(tokenIdentifier);
		expect((await userRow(account.userId)).tokenIdentifier).toBe(
			`demo-seed|barbarian-king|${tokenIdentifier}`,
		);
		const tokens = (await users()).map((user) => user.tokenIdentifier);
		expect(tokens).not.toContain("demo-seed|barbarian-king");
	});

	it("keeps two accounts that stand in at once apart", async () => {
		const wizard = await fillAndJoin();
		const goblin = await joinTestAccount({
			firstName: "Goblin",
			email: "goblin+clerk_test@neighbors.test",
		});

		await standIn({ account: wizard, for: "Barbarian" });
		await standIn({ account: goblin, for: "Dragon" });
		await standDown("Dragon");

		expect(await listingNames(wizard)).toEqual(demoListings("Barbarian"));
		expect(await listingNames(goblin)).toEqual(["Tile cutter"]);
	});

	it("lets an admin account stand in for the admin neighbor", async () => {
		const account = await fillAndJoin({ role: "admin" });

		await standIn({ account, for: "Archer" });

		expect((await account.client.query(api.users.me, {})).role).toBe("admin");
		expect(await listingNames(account)).toContain("Circular saw");
	});

	it("takes the admin screens from an admin account that stands in for a user", async () => {
		const account = await fillAndJoin({ role: "admin" });

		await standIn({ account, for: "Barbarian" });
		await account.client.mutation(api.users.ensure, {});

		expect((await account.client.query(api.users.me, {})).role).toBe("user");

		await standDown("Barbarian");

		expect((await account.client.query(api.users.me, {})).role).toBe("admin");
	});

	it("refuses the admin neighbor to an account that is not an admin", async () => {
		const account = await fillAndJoin();
		const before = await users();

		await expect(standIn({ account, for: "Archer" })).rejects.toThrow("Archer is an admin");

		expect(await users()).toEqual(before);
	});

	it("refuses a name that is no demo neighbor and lists the names that work", async () => {
		const account = await fillAndJoin();
		const before = await users();

		await expect(standIn({ account, for: "Vera" })).rejects.toThrow(
			"Use one of Archer, Barbarian, Healer, Dragon, Witch.",
		);

		expect(await users()).toEqual(before);
	});

	it.each(["grace@example.com", "grace+clerk_tester@example.com"])(
		"refuses %s, which is no Clerk test address",
		async (email) => {
			await world.t.mutation(internal.seed.fill, {});
			const account = await joinTestAccount({ firstName: "Grace", email });
			const before = await users();

			await expect(standIn({ account, for: "Barbarian" })).rejects.toThrow(
				"Only a Clerk test address",
			);

			expect(await users()).toEqual(before);
		},
	);

	it("refuses an address that no user has", async () => {
		await fillAndJoin();
		const before = await users();

		await expect(
			standIn({ account: { email: "nobody+clerk_test@example.com" }, for: "Barbarian" }),
		).rejects.toThrow("No user has that email address.");

		expect(await users()).toEqual(before);
	});

	it("refuses an address that two users have", async () => {
		const account = await fillAndJoin();
		await joinTestAccount({ firstName: "Goblin", email: account.email });
		const before = await users();

		await expect(standIn({ account, for: "Barbarian" })).rejects.toThrow("More than one user");

		expect(await users()).toEqual(before);
	});

	it.each(["Barbarian", "Healer"])(
		"refuses %s to an account that already stands in, before users.ensure has run",
		async (name) => {
			const account = await fillAndJoin();
			await standIn({ account, for: "Barbarian" });
			const before = await users();

			await expect(standIn({ account, for: name })).rejects.toThrow(
				"That account already stands in for Barbarian.",
			);

			expect(await users()).toEqual(before);
		},
	);

	it.each(["Barbarian", "Healer"])(
		"refuses %s to an account that already stands in, after users.ensure has run",
		async (name) => {
			const account = await fillAndJoin();
			await standIn({ account, for: "Barbarian" });
			await account.client.mutation(api.users.ensure, {});
			const before = await users();

			await expect(standIn({ account, for: name })).rejects.toThrow(
				"That account already stands in for Barbarian.",
			);

			expect(await users()).toEqual(before);
		},
	);

	it("refuses an account that changed its address while it stood in", async () => {
		const account = await fillAndJoin();
		const { tokenIdentifier } = await userRow(account.userId);
		await standIn({ account, for: "Barbarian" });
		const email = "augusta+clerk_test@example.com";
		await world.t
			.withIdentity({ tokenIdentifier, email, givenName: "Augusta" })
			.mutation(api.users.ensure, {});
		const before = await users();

		await expect(standIn({ account: { email }, for: "Healer" })).rejects.toThrow(
			"That account already stands in for Barbarian.",
		);

		expect(await users()).toEqual(before);
	});

	it("refuses a neighbor that somebody already stands in for", async () => {
		const account = await fillAndJoin();
		const other = await joinTestAccount({
			firstName: "Goblin",
			email: "goblin+clerk_test@anurag.gg",
		});
		await standIn({ account, for: "Barbarian" });
		const before = await users();

		await expect(standIn({ account: other, for: "Barbarian" })).rejects.toThrow(
			"Somebody already stands in for Barbarian.",
		);

		expect(await users()).toEqual(before);
	});

	it("refuses a neighbor who is not on the board because the seed never ran", async () => {
		const account = await joinTestAccount();
		const before = await users();

		await expect(standIn({ account, for: "Barbarian" })).rejects.toThrow(
			"Barbarian is not on the board.",
		);

		expect(await users()).toEqual(before);
	});
});

describe("seed.standDown", () => {
	it("puts the users table back and gives the account its listing again", async () => {
		const account = await fillAndJoin();
		const before = await users();
		await standIn({ account, for: "Barbarian" });
		await account.client.mutation(api.users.ensure, {});

		await standDown("Barbarian");

		expect(await users()).toEqual(before);
		expect(await listingNames(account)).toEqual(["Tile cutter"]);
	});

	it("leaves the account free to stand in for another neighbor", async () => {
		const account = await fillAndJoin();
		await standIn({ account, for: "Barbarian" });
		await account.client.mutation(api.users.ensure, {});
		await standDown("Barbarian");

		await standIn({ account, for: "Dragon" });

		expect(await borrowedNames(account)).toEqual([
			"Camp stove",
			"Pressure washer",
			"Stand mixer",
		]);
		expect(await listingNames(account)).toContain("Claw hammer");
	});

	it("keeps the role and badge the neighbor's row has by then", async () => {
		const account = await fillAndJoin();
		const barbarian = await neighborRow("Barbarian");
		await standIn({ account, for: "Barbarian" });
		await world.t.run(async (ctx) => {
			await ctx.db.patch(barbarian._id, { role: "admin", isTrustedLender: false });
		});

		await standDown("Barbarian");

		expect(await userRow(barbarian._id)).toEqual({
			...barbarian,
			role: "admin",
			isTrustedLender: false,
		});
	});

	it("refuses a name that is no demo neighbor", async () => {
		await fillAndJoin();
		const before = await users();

		await expect(standDown("Vera")).rejects.toThrow('No demo neighbor is called "Vera".');

		expect(await users()).toEqual(before);
	});

	it("refuses a neighbor nobody stands in for", async () => {
		const account = await fillAndJoin();
		await standIn({ account, for: "Barbarian" });
		const before = await users();

		await expect(standDown("Healer")).rejects.toThrow("Nobody stands in for Healer.");

		expect(await users()).toEqual(before);
	});

	it("refuses a neighbor whose row no longer holds the account's token", async () => {
		const account = await fillAndJoin();
		const barbarian = await neighborRow("Barbarian");
		await standIn({ account, for: "Barbarian" });
		await world.t.run(async (ctx) => {
			await ctx.db.patch(barbarian._id, { tokenIdentifier: barbarian.tokenIdentifier });
		});
		const before = await users();

		await expect(standDown("Barbarian")).rejects.toThrow(
			"The account standing in for Barbarian has no row to sign in to.",
		);

		expect(await users()).toEqual(before);
	});
});

describe("the seed module", () => {
	it("has no function a client can call", async () => {
		const names = (await publicFunctions()).map((found) => found.name);

		expect(names.filter((name) => name.startsWith("seed:"))).toEqual([]);
	});
});
