import type { Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { DISPATCH_POLICY, DURATION, NOTIFICATION_ROUTING } from "../../constants";
import type { Calendar } from "../loans";
import type { Users } from "../users";
import { DEMO_LOANS, DEMO_NEIGHBORS, DEMO_TOOLS } from "./constants";
import { StandIns } from "./standIns";

/**
 * The demo board. Seeds an empty deployment with believable data, and lets a
 * Clerk test account stand in for one of its neighbors. Every notification the
 * seed writes is in a state the sweep leaves alone, so seeding sends nothing.
 */
export class Demo<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly calendar: Calendar;
	private readonly standIns: StandIns<Ctx>;

	constructor({ ctx, calendar, users }: { ctx: Ctx; calendar: Calendar; users: Users<Ctx> }) {
		this.ctx = ctx;
		this.calendar = calendar;
		this.standIns = new StandIns({ ctx, users });
	}

	async fill(this: Demo<MutationCtx>): Promise<null> {
		await this.assertEmpty();
		const neighbors = await this.addNeighbors();
		const listings = await this.addListings(neighbors);
		await this.addLoans({ neighbors, listings });
		return null;
	}

	/** Shows a test account the tools and loans of a demo neighbor. */
	async standIn(
		this: Demo<MutationCtx>,
		request: { email: string; for: string },
	): Promise<null> {
		return await this.standIns.begin(request);
	}

	/** Gives the account and the neighbor their own tokens back. */
	async standDown(this: Demo<MutationCtx>, request: { for: string }): Promise<null> {
		return await this.standIns.end(request);
	}

	private async assertEmpty(): Promise<void> {
		for (const table of ["users", "tools", "loans"] as const) {
			if (await this.ctx.db.query(table).first()) {
				throw new Error(
					`The demo seed needs an empty deployment, and the ${table} table has rows. Nothing was written.`,
				);
			}
		}
	}

	private async addNeighbors(this: Demo<MutationCtx>): Promise<Map<string, Id<"users">>> {
		const neighbors = new Map<string, Id<"users">>();
		for (const person of DEMO_NEIGHBORS.PEOPLE) {
			neighbors.set(person.firstName, await this.ctx.db.insert("users", { ...person }));
		}
		return neighbors;
	}

	private async addListings(
		this: Demo<MutationCtx>,
		neighbors: Map<string, Id<"users">>,
	): Promise<Map<string, { toolId: Id<"tools">; ownerId: Id<"users"> }>> {
		const listings = new Map<string, { toolId: Id<"tools">; ownerId: Id<"users"> }>();
		for (const { owner, ...listing } of DEMO_TOOLS.LISTINGS) {
			const ownerId = this.named(neighbors, owner);
			const toolId = await this.ctx.db.insert("tools", {
				...listing,
				ownerId,
				isListed: true,
			});
			listings.set(listing.name, { toolId, ownerId });
		}
		return listings;
	}

	private async addLoans(
		this: Demo<MutationCtx>,
		{
			neighbors,
			listings,
		}: {
			neighbors: Map<string, Id<"users">>;
			listings: Map<string, { toolId: Id<"tools">; ownerId: Id<"users"> }>;
		},
	): Promise<void> {
		const today = this.calendar.today();
		const now = Date.now();
		const timeAgo = (days: number) => now - days * DURATION.DAY_MS;

		for (const [position, borrowing] of DEMO_LOANS.BORROWINGS.entries()) {
			const { toolId, ownerId: lenderId } = this.named(listings, borrowing.tool);
			const borrowerId = this.named(neighbors, borrowing.borrower);
			const loanId = await this.ctx.db.insert("loans", {
				toolId,
				lenderId,
				borrowerId,
				startDate: this.calendar.addDays(today, borrowing.startsIn),
				endDate: this.calendar.addDays(today, borrowing.endsIn),
				status: borrowing.status,
				requestedAt: timeAgo(borrowing.requestedDaysAgo),
				decidedAt:
					borrowing.decidedDaysAgo === null ? undefined : timeAgo(borrowing.decidedDaysAgo),
				returnedAt:
					borrowing.returnedDaysAgo === null ? undefined : timeAgo(borrowing.returnedDaysAgo),
			});

			for (const { kind, status, daysAgo } of borrowing.notices) {
				const isReminder = kind === "loan.overdue";
				const reminderKey = `reminder:${loanId}:${this.calendar.addDays(today, -daysAgo)}`;
				// Never a real n8n execution id, so no report can reach a seeded row.
				const claim = { claimedBy: `demo-seed-${position}-${kind}` };
				const notificationId = await this.ctx.db.insert("notifications", {
					key: isReminder ? reminderKey : "",
					kind,
					loanId,
					recipientId:
						NOTIFICATION_ROUTING.RECIPIENT[kind] === "lender" ? lenderId : borrowerId,
					status,
					// A reminder is pulled by n8n, so it is never dispatched.
					attempts: isReminder ? 0 : 1,
					...(status === "sent" && { ...claim, channel: "email", sentAt: timeAgo(daysAgo) }),
					...(status === "unconfirmed" && claim),
					...(status === "dead" && {
						attempts: DISPATCH_POLICY.MAX_ATTEMPTS,
						lastError: DEMO_LOANS.DEAD_NOTICE_ERROR,
					}),
				});
				if (!isReminder) {
					await this.ctx.db.patch(notificationId, { key: `event:${notificationId}` });
				}
			}
		}
	}

	private named<Row>(rows: Map<string, Row>, name: string): Row {
		const row = rows.get(name);
		if (row === undefined) throw new Error(`The demo data names "${name}" without defining it.`);
		return row;
	}
}
