import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { LoanStatus, ToolCategory } from "../shared/types";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { DURATION } from "./constants";
import type { Member } from "./testing/types";
import { World, expectRefusal } from "./testing/world.fixture";

let world: World;

beforeEach(async () => {
	// 2027-01-04 in the community zone.
	world = await World.make();
});

afterEach(() => {
	world.end();
});

/** A transaction's clock can run a millisecond ahead of the frozen one. */
function justNow(): number {
	return expect.closeTo(Date.now(), -1);
}

/** A lender with one tool, a neighbor, and an admin. */
async function neighbors(): Promise<{
	lender: Member;
	borrower: Member;
	admin: Member;
	toolId: Id<"tools">;
}> {
	const lender = await world.join({ firstName: "Lena" });
	const borrower = await world.join({ firstName: "Bo" });
	const admin = await world.join({ firstName: "Ada", role: "admin" });
	return { lender, borrower, admin, toolId: await world.list(lender) };
}

/** A valid listing with the given fields changed. */
function draft(changes: { name?: string; description?: string } = {}) {
	return {
		name: "Hedge trimmer",
		category: "garden" as const,
		condition: "good" as const,
		description: "Cuts hedges.",
		...changes,
	};
}

/** Every listed tool a signed-in user can browse. */
async function browse(member: Member, category?: ToolCategory) {
	const { page } = await member.client.query(api.tools.list, {
		category,
		paginationOpts: { numItems: 100, cursor: null },
	});
	return page;
}

function countTools(): Promise<number> {
	return world.t.run(async (ctx) => (await ctx.db.query("tools").collect()).length);
}

function auditRows() {
	return world.t.run((ctx) => ctx.db.query("auditLog").collect());
}

describe("listing text", () => {
	it.each([
		["a 3 character name", { name: "Saw" }, { name: "Saw" }],
		["a padded 60 character name", { name: `  ${"a".repeat(60)}  ` }, { name: "a".repeat(60) }],
		["no description", { description: "   " }, { description: "" }],
		[
			"a padded 280 character description",
			{ description: ` ${"d".repeat(280)} ` },
			{ description: "d".repeat(280) },
		],
	])("accepts %s and stores it trimmed", async (_, changes, stored) => {
		const { lender, toolId } = await neighbors();

		const created = await lender.client.mutation(api.tools.create, draft(changes));
		await lender.client.mutation(api.tools.edit, { toolId, ...draft(changes) });

		expect(await world.tool(created.toolId)).toMatchObject({
			...stored,
			ownerId: lender.userId,
			isListed: true,
		});
		expect(await world.tool(toolId)).toMatchObject(stored);
	});

	it.each([
		["a 2 character name", { name: "Ax" }],
		["a name that is 2 characters once trimmed", { name: "  Ax  " }],
		["a name of spaces", { name: "     " }],
		["a 61 character name", { name: "a".repeat(61) }],
		["a 281 character description", { description: "d".repeat(281) }],
	])("refuses %s on create and on edit", async (_, changes) => {
		const { lender, toolId } = await neighbors();
		const before = await world.tool(toolId);

		await expectRefusal(
			lender.client.mutation(api.tools.create, draft(changes)),
			"INVALID_INPUT",
		);
		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...draft(changes) }),
			"INVALID_INPUT",
		);

		expect(await countTools()).toBe(1);
		expect(await world.tool(toolId)).toEqual(before);
	});

	it("limits how fast one user can list, without charging for refused input", async () => {
		const { lender } = await neighbors();
		await expectRefusal(
			lender.client.mutation(api.tools.create, draft({ name: "Ax" })),
			"INVALID_INPUT",
		);
		for (let count = 0; count < 10; count++) {
			await lender.client.mutation(api.tools.create, draft());
		}
		await expectRefusal(lender.client.mutation(api.tools.create, draft()), "LIMIT_REACHED");
		expect(await countTools()).toBe(11);

		// Twenty an hour is one every three minutes.
		await world.advance(3 * 60 * DURATION.SECOND_MS);
		await lender.client.mutation(api.tools.create, draft());
	});
});

describe("who may change a listing", () => {
	it.each(["borrower", "admin"] as const)("forbids the %s, who is not the owner", async (who) => {
		const people = await neighbors();
		const { toolId } = people;
		const before = await world.tool(toolId);

		await expectRefusal(
			people[who].client.mutation(api.tools.edit, { toolId, ...draft() }),
			"FORBIDDEN",
		);
		await expectRefusal(people[who].client.mutation(api.tools.remove, { toolId }), "FORBIDDEN");

		expect(await world.tool(toolId)).toEqual(before);
	});

	it("refuses a caller who is not signed in", async () => {
		const { toolId } = await neighbors();

		await expectRefusal(world.t.mutation(api.tools.create, draft()), "UNAUTHENTICATED");
		await expectRefusal(
			world.t.mutation(api.tools.edit, { toolId, ...draft() }),
			"UNAUTHENTICATED",
		);
		await expectRefusal(world.t.mutation(api.tools.remove, { toolId }), "UNAUTHENTICATED");
		await expectRefusal(world.t.query(api.tools.mine, {}), "UNAUTHENTICATED");
		await expectRefusal(world.t.query(api.tools.detail, { toolId }), "UNAUTHENTICATED");
		await expectRefusal(
			world.t.query(api.tools.list, { paginationOpts: { numItems: 10, cursor: null } }),
			"UNAUTHENTICATED",
		);
	});

	it("keeps admin removal and the lender list to admins", async () => {
		const { lender, toolId } = await neighbors();

		await expectRefusal(
			lender.client.mutation(api.admin.removeListing, { toolId }),
			"FORBIDDEN",
		);
		await expectRefusal(lender.client.query(api.admin.lenders, {}), "FORBIDDEN");
		expect((await world.tool(toolId)).isListed).toBe(true);
	});

	it("refuses to edit or remove a listing that is already removed", async () => {
		const { lender, admin, toolId } = await neighbors();
		await lender.client.mutation(api.tools.remove, { toolId });
		const removed = await world.tool(toolId);

		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...draft() }),
			"INVALID_TRANSITION",
		);
		await expectRefusal(
			lender.client.mutation(api.tools.remove, { toolId }),
			"INVALID_TRANSITION",
		);
		await expectRefusal(
			admin.client.mutation(api.admin.removeListing, { toolId }),
			"INVALID_TRANSITION",
		);

		expect(await world.tool(toolId)).toEqual(removed);
		expect(await auditRows()).toEqual([]);
	});
});

describe("removing a listing", () => {
	it.each([
		["booked for later", 3, 5],
		["out today", 0, 2],
		["overdue", -6, -2],
	])("is refused to the owner while the tool is %s", async (_, startsIn, endsIn) => {
		const { lender, borrower, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower, startsIn, endsIn });
		const requested = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 20,
			endsIn: 21,
			status: "requested",
		});

		await expectRefusal(
			lender.client.mutation(api.tools.remove, { toolId }),
			"INVALID_TRANSITION",
		);

		expect((await world.tool(toolId)).isListed).toBe(true);
		expect((await world.loan(requested)).status).toBe("requested");
		expect(await world.notifications(requested)).toEqual([]);
	});

	it("declines each open request and tells its borrower", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const other = await world.join({ firstName: "Oz" });
		const requests = [];
		for (const [member, startsIn] of [
			[borrower, 2],
			[other, 10],
		] as const) {
			const loanId = await world.lend({
				toolId,
				lender,
				borrower: member,
				startsIn,
				endsIn: startsIn + 1,
				status: "requested",
			});
			requests.push({ loanId, member });
		}
		const returned = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: -8,
			endsIn: -6,
			status: "returned",
		});

		await lender.client.mutation(api.tools.remove, { toolId });

		expect(await world.tool(toolId)).toMatchObject({
			isListed: false,
			removedBy: "owner",
			removedAt: justNow(),
		});
		for (const { loanId, member } of requests) {
			expect((await world.loan(loanId)).status).toBe("declined");
			const sent = await world.notifications(loanId);
			expect(sent.map(({ kind, recipientId }) => [kind, recipientId])).toEqual([
				["loan.declined", member.userId],
			]);
		}
		expect((await world.loan(returned)).status).toBe("returned");
		expect(await world.notifications(returned)).toEqual([]);
		expect(await auditRows()).toEqual([]);
	});

	it("is always open to an admin, keeps the approved loan and writes the audit row", async () => {
		const { lender, borrower, admin, toolId } = await neighbors();
		const out = await world.lend({ toolId, lender, borrower, startsIn: 0, endsIn: 2 });
		const requested = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 10,
			endsIn: 11,
			status: "requested",
		});

		await admin.client.mutation(api.admin.removeListing, { toolId });

		expect(await world.tool(toolId)).toMatchObject({ isListed: false, removedBy: "admin" });
		expect((await world.loan(out)).status).toBe("approved");
		expect((await world.loan(requested)).status).toBe("declined");
		expect((await world.notifications(requested)).map((row) => row.kind)).toEqual([
			"loan.declined",
		]);
		expect(await auditRows()).toMatchObject([
			{
				actorId: admin.userId,
				action: "listing.removed",
				targetType: "tools",
				targetId: toolId,
			},
		]);
		// The lender can still close the loan on a removed tool.
		await lender.client.mutation(api.loans.markReturned, { loanId: out });
	});

	it("is allowed to the owner once the tool is returned", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({ toolId, lender, borrower, startsIn: -3, endsIn: -1 });
		await lender.client.mutation(api.loans.markReturned, { loanId });

		await lender.client.mutation(api.tools.remove, { toolId });

		expect((await world.tool(toolId)).isListed).toBe(false);
	});
});

describe("availability", () => {
	it.each([
		["booked for later", "approved", 2, 4, false],
		["starting today", "approved", 0, 4, true],
		["overdue", "approved", -6, -2, true],
		["returned", "returned", -6, -2, false],
		["only requested", "requested", 0, 2, false],
		["cancelled", "cancelled", 0, 2, false],
	] as const)("of a tool %s", async (_, status, startsIn, endsIn, isOnLoan) => {
		const { lender, borrower, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower, startsIn, endsIn, status });

		expect((await browse(borrower))[0].isOnLoan).toBe(isOnLoan);
		expect((await borrower.client.query(api.tools.detail, { toolId })).isOnLoan).toBe(isOnLoan);
		expect((await lender.client.query(api.tools.mine, {}))[0].isOnLoan).toBe(isOnLoan);
		expect((await world.t.query(api.catalog.listed, {}))[0].isOnLoan).toBe(isOnLoan);
	});

	it.each<[string, [status: LoanStatus, startsIn: number, endsIn: number][], number | null]>([
		["with no loan", [], null],
		["booked for later", [["approved", 2, 4]], null],
		["out until a later day", [["approved", -1, 3]], 3],
		["out and due today", [["approved", -2, 0]], 0],
		["overdue", [["approved", -6, -2]], null],
		[
			"out while an older loan on it is still overdue",
			[
				["approved", 0, 2],
				["approved", -6, -2],
			],
			null,
		],
		["returned", [["returned", -6, 2]], null],
		["only requested", [["requested", 0, 2]], null],
	])("gives the due date of a tool %s", async (_, loans, dueIn) => {
		const { lender, borrower, toolId } = await neighbors();
		for (const [status, startsIn, endsIn] of loans) {
			await world.lend({ toolId, lender, borrower, startsIn, endsIn, status });
		}
		const dueDate = dueIn === null ? null : world.day(dueIn);

		expect((await browse(borrower))[0].dueDate).toBe(dueDate);
		expect((await borrower.client.query(api.tools.detail, { toolId })).dueDate).toBe(dueDate);
	});

	it("changes when the start date arrives, with no write", async () => {
		const { lender, borrower, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower, startsIn: 1, endsIn: 2 });
		expect((await borrower.client.query(api.tools.detail, { toolId })).isOnLoan).toBe(false);

		await world.advance(DURATION.DAY_MS);

		expect((await borrower.client.query(api.tools.detail, { toolId })).isOnLoan).toBe(true);
	});

	it("lists the booked days in date order, an overdue loan up to today", async () => {
		const { lender, borrower, toolId } = await neighbors();
		for (const [status, startsIn, endsIn] of [
			["approved", 9, 11],
			["approved", -6, -2],
			["requested", 20, 21],
			["returned", -20, -18],
			["declined", 30, 31],
		] as const) {
			await world.lend({ toolId, lender, borrower, startsIn, endsIn, status });
		}

		const { bookedRanges } = await borrower.client.query(api.tools.detail, { toolId });

		expect(bookedRanges).toEqual([
			{ startDate: world.day(-6), endDate: world.day(0) },
			{ startDate: world.day(9), endDate: world.day(11) },
		]);
	});
});

describe("browsing", () => {
	it("shows the lender by name, never by address, and marks your own", async () => {
		const { lender, borrower, toolId } = await neighbors();

		const [seen] = await browse(borrower);

		expect(seen).toEqual({
			toolId,
			name: "Cordless drill",
			category: "power-tools",
			condition: "good",
			description: "",
			isOnLoan: false,
			dueDate: null,
			isOwn: false,
			lender: { firstName: "Lena", lastInitial: "T", isTrustedLender: false },
			photo: null,
		});
		expect((await browse(lender))[0].isOwn).toBe(true);
		const detail = await borrower.client.query(api.tools.detail, { toolId });
		expect(JSON.stringify(detail)).not.toContain(lender.email);
	});

	it("filters by category and leaves removed tools out", async () => {
		const { lender, borrower } = await neighbors();
		const rake = await world.list(lender, { name: "Leaf rake", category: "garden" });
		await world.list(lender, {
			name: "Old mower",
			category: "garden",
			isListed: false,
			removedBy: "owner",
		});

		expect((await browse(borrower, "garden")).map((tool) => tool.toolId)).toEqual([rake]);
		expect(await browse(borrower, "kitchen")).toEqual([]);
		expect((await browse(borrower)).map((tool) => tool.name).sort()).toEqual([
			"Cordless drill",
			"Leaf rake",
		]);
	});

	it("lists the newest first whatever the category, across pages", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const added = [toolId];
		// Neither this category order nor its reverse matches the order of listing.
		for (const category of ["garden", "camping", "power-tools", "automotive"] as const) {
			added.push(await world.list(lender, { category }));
		}
		const newestFirst = [...added].reverse();

		const first = await borrower.client.query(api.tools.list, {
			paginationOpts: { numItems: 2, cursor: null },
		});
		const rest = await borrower.client.query(api.tools.list, {
			paginationOpts: { numItems: 10, cursor: first.continueCursor },
		});

		expect(first.page.map((tool) => tool.toolId)).toEqual(newestFirst.slice(0, 2));
		expect(rest.page.map((tool) => tool.toolId)).toEqual(newestFirst.slice(2));
	});

	it("pages through a category without repeating or skipping", async () => {
		const { lender, borrower } = await neighbors();
		const added: Id<"tools">[] = [];
		for (let count = 0; count < 5; count++) {
			added.push(await world.list(lender, { category: "camping" }));
		}

		const seen: Id<"tools">[] = [];
		let cursor: string | null = null;
		let pages = 0;
		let isDone = false;
		while (!isDone && pages < 5) {
			const result: { page: { toolId: Id<"tools"> }[]; continueCursor: string; isDone: boolean } =
				await borrower.client.query(api.tools.list, {
					category: "camping",
					paginationOpts: { numItems: 2, cursor },
				});
			expect(result.page.length).toBeLessThanOrEqual(2);
			seen.push(...result.page.map((tool) => tool.toolId));
			cursor = result.continueCursor;
			isDone = result.isDone;
			pages += 1;
		}

		expect(isDone).toBe(true);
		// Newest first.
		expect(seen).toEqual([...added].reverse());
	});

	it("hides a removed tool from everyone but its owner and admins", async () => {
		const { lender, borrower, admin, toolId } = await neighbors();
		await lender.client.mutation(api.tools.remove, { toolId });

		await expectRefusal(borrower.client.query(api.tools.detail, { toolId }), "NOT_FOUND");
		for (const member of [lender, admin]) {
			expect((await member.client.query(api.tools.detail, { toolId })).toolId).toBe(toolId);
		}
	});

	it("does not find a tool that does not exist", async () => {
		const { borrower, toolId } = await neighbors();
		await world.t.run((ctx) => ctx.db.delete(toolId));

		await expectRefusal(borrower.client.query(api.tools.detail, { toolId }), "NOT_FOUND");
	});

	it("does not find a tool by an id that names no tool", async () => {
		const { lender, borrower } = await neighbors();

		for (const toolId of ["abc", lender.userId]) {
			await expectRefusal(borrower.client.query(api.tools.detail, { toolId }), "NOT_FOUND");
		}
	});
});

describe("my listings", () => {
	it("include removed ones and say which can be removed", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const booked = await world.list(lender);
		const removed = await world.list(lender, {
			isListed: false,
			removedBy: "admin",
			removedAt: Date.now(),
		});
		await world.lend({ toolId: booked, lender, borrower, startsIn: 3, endsIn: 4 });

		const listings = await lender.client.query(api.tools.mine, {});

		expect(
			Object.fromEntries(
				listings.map(({ toolId, isListed, canRemove, removedBy, removedAt }) => [
					toolId,
					{ isListed, canRemove, removedBy, removedAt },
				]),
			),
		).toEqual({
			[toolId]: { isListed: true, canRemove: true, removedBy: null, removedAt: null },
			[booked]: { isListed: true, canRemove: false, removedBy: null, removedAt: null },
			[removed]: {
				isListed: false,
				canRemove: false,
				removedBy: "admin",
				removedAt: Date.now(),
			},
		});
		expect(await borrower.client.query(api.tools.mine, {})).toEqual([]);
	});
});

describe("the admin list of lenders", () => {
	it("holds every owner of a listing and counts only the listed ones", async () => {
		// The borrower and the admin of this setup never listed anything.
		const { lender, admin } = await neighbors();
		await world.list(lender, { category: "garden" });
		await world.list(lender, { isListed: false, removedBy: "owner" });
		const former = await world.join({ firstName: "Tess", isTrustedLender: true });
		await world.list(former, { isListed: false, removedBy: "admin" });
		const entry = (member: Member, firstName: string) => ({
			userId: member.userId,
			firstName,
			lastInitial: "T",
			email: member.email,
		});

		expect(await admin.client.query(api.admin.lenders, {})).toEqual([
			{ ...entry(lender, "Lena"), isTrustedLender: false, listingCount: 2 },
			{ ...entry(former, "Tess"), isTrustedLender: true, listingCount: 0 },
		]);

		await admin.client.mutation(api.admin.markTrusted, {
			userId: former.userId,
			isTrustedLender: false,
		});

		expect((await admin.client.query(api.admin.lenders, {}))[1]).toEqual({
			...entry(former, "Tess"),
			isTrustedLender: false,
			listingCount: 0,
		});
	});
});

describe("free tools between two dates", () => {
	async function freeIds(member: Member, startsIn: number, endsIn: number) {
		const result = await member.client.query(api.tools.freeBetween, {
			startDate: world.day(startsIn),
			endDate: world.day(endsIn),
		});
		return { ids: result.tools.map(({ toolId }) => toolId), isComplete: result.isComplete };
	}

	it("returns tools with no loan and excludes own and removed ones, newest first", async () => {
		const { lender, borrower, toolId: first } = await neighbors();
		const second = await world.list(lender, { name: "Jigsaw" });
		await world.list(borrower, { name: "Own tool" });
		await world.list(lender, { name: "Removed", isListed: false, removedBy: "owner" });

		expect(await freeIds(borrower, 3, 5)).toEqual({ ids: [second, first], isComplete: true });
	});

	it.each([
		["ends on the first day", 1, 3, false],
		["starts on the last day", 5, 7, false],
		["lies inside", 4, 4, false],
		["surrounds the range", 2, 6, false],
		["ends the day before", 1, 2, true],
		["starts the day after", 6, 7, true],
	])("when an approved loan %s, free is %s", async (_, startsIn, endsIn, expectedFree) => {
		const { lender, borrower, admin, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower: admin, startsIn, endsIn });

		expect(await freeIds(borrower, 3, 5)).toEqual({
			ids: expectedFree ? [toolId] : [],
			isComplete: true,
		});
	});

	it.each(["requested", "declined", "cancelled", "returned"] as const)(
		"ignores a %s loan on those days",
		async (status: LoanStatus) => {
			const { lender, borrower, admin, toolId } = await neighbors();
			await world.lend({ toolId, lender, borrower: admin, startsIn: 3, endsIn: 5, status });

			expect(await freeIds(borrower, 3, 5)).toEqual({ ids: [toolId], isComplete: true });
		},
	);

	it("treats a late loan as holding today and not tomorrow", async () => {
		const { lender, borrower, admin, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower: admin, startsIn: -4, endsIn: -2 });

		expect(await freeIds(borrower, 0, 0)).toEqual({ ids: [], isComplete: true });
		expect(await freeIds(borrower, 1, 1)).toEqual({ ids: [toolId], isComplete: true });
	});

	it("stops at 60 free tools, marks overflow incomplete, and skips held tools before counting", async () => {
		const { lender, borrower, admin, toolId: first } = await neighbors();
		const added: Id<"tools">[] = [first];
		for (let index = 1; index < 60; index += 1) {
			added.push(await world.list(lender, { name: `Tool ${index}` }));
		}
		const held = await world.list(lender, { name: "Held newest" });
		await world.lend({ toolId: held, lender, borrower: admin, startsIn: 3, endsIn: 5 });

		// Exactly 60 free tools even with a held one newest.
		expect(await freeIds(borrower, 3, 5)).toEqual({
			ids: [...added].reverse(),
			isComplete: true,
		});

		const extra = await world.list(lender, { name: "Tool 60" });
		expect(await freeIds(borrower, 3, 5)).toEqual({
			ids: [...added, extra].reverse().slice(0, 60),
			isComplete: false,
		});
	});

	it("clamps a range that began yesterday to today and returns empty when the range is over", async () => {
		const { lender, borrower, admin, toolId: late } = await neighbors();
		const free = await world.list(lender, { name: "Free tool" });
		await world.lend({ toolId: late, lender, borrower: admin, startsIn: -4, endsIn: -2 });

		expect(await freeIds(borrower, -1, 1)).toEqual({ ids: [free], isComplete: true });
		expect(await freeIds(borrower, -3, -1)).toEqual({ ids: [], isComplete: true });
	});

	it("refuses invalid dates, reversed ranges, ranges past 14 days, and starts past 60 days", async () => {
		const { borrower } = await neighbors();
		const invalid: [string, string][] = [
			["2027-02-30", world.day(2)],
			[world.day(5), world.day(4)],
			[world.day(0), world.day(14)],
			[world.day(-1), world.day(14)],
			[world.day(61), world.day(61)],
		];
		for (const [startDate, endDate] of invalid) {
			await expectRefusal(
				borrower.client.query(api.tools.freeBetween, { startDate, endDate }),
				"INVALID_INPUT",
			);
		}
	});

	it("refuses an anonymous caller", async () => {
		await expectRefusal(
			world.t.query(api.tools.freeBetween, {
				startDate: world.day(1),
				endDate: world.day(2),
			}),
			"UNAUTHENTICATED",
		);
	});
});
