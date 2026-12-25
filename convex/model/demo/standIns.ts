import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import type { Users } from "../users";
import { DEMO_NEIGHBORS, DEMO_STAND_IN } from "./constants";

type Person = (typeof DEMO_NEIGHBORS.PEOPLE)[number];

/**
 * Lets a Clerk test account act as a demo neighbor by moving tokens between rows.
 * The neighbor's row takes the account's token. The account's own row is parked
 * under both tokens, which is everything needed to undo the swap.
 */
export class StandIns<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly users: Users<Ctx>;

	constructor({ ctx, users }: { ctx: Ctx; users: Users<Ctx> }) {
		this.ctx = ctx;
		this.users = users;
	}

	async begin(
		this: StandIns<MutationCtx>,
		{ email, for: name }: { email: string; for: string },
	): Promise<null> {
		const person = this.person(name);
		// Parking a real person's row would lock them out of their own things.
		if (!email.includes(DEMO_STAND_IN.TEST_ADDRESS_MARK)) {
			throw new Error(
				"Only a Clerk test address can stand in, one with +clerk_test before the @. Nothing was written.",
			);
		}
		await this.assertFree(email);
		const account = await this.users.withEmail(email);
		if (await this.parkedFor(person)) {
			throw new Error(
				`Somebody already stands in for ${name}. Run seed:standDown for ${name} first. Nothing was written.`,
			);
		}
		const neighbor = await this.users.withToken(person.tokenIdentifier);
		if (!neighbor) {
			throw new Error(
				`${name} is not on the board. seed:fill puts the neighbors there, and it needs an empty deployment. Nothing was written.`,
			);
		}
		if (neighbor.role === "admin" && account.role !== "admin") {
			throw new Error(
				`${name} is an admin and that account is not. Run users:promote for it first. Nothing was written.`,
			);
		}

		await this.ctx.db.patch(account._id, {
			tokenIdentifier: `${this.parkedPrefix(person)}${account.tokenIdentifier}`,
		});
		await this.ctx.db.patch(neighbor._id, { tokenIdentifier: account.tokenIdentifier });
		return null;
	}

	async end(this: StandIns<MutationCtx>, { for: name }: { for: string }): Promise<null> {
		const person = this.person(name);
		const parked = await this.parkedFor(person);
		if (!parked) throw new Error(`Nobody stands in for ${name}. Nothing was written.`);
		const accountToken = this.accountToken({ parked, person });
		const neighbor = await this.users.withToken(accountToken);
		if (!neighbor) {
			throw new Error(
				`The account standing in for ${name} has no row to sign in to. Nothing was written.`,
			);
		}

		const { tokenIdentifier, firstName, lastInitial, email } = person;
		await this.ctx.db.patch(neighbor._id, { tokenIdentifier, firstName, lastInitial, email });
		await this.ctx.db.patch(parked._id, { tokenIdentifier: accountToken });
		return null;
	}

	private person(name: string): Person {
		const person = DEMO_NEIGHBORS.PEOPLE.find((candidate) => candidate.firstName === name);
		if (!person) {
			const names = DEMO_NEIGHBORS.PEOPLE.map((candidate) => candidate.firstName).join(", ");
			throw new Error(`No demo neighbor is called "${name}". Use one of ${names}.`);
		}
		return person;
	}

	/**
	 * Refuses an account that already stands in. Its parked row holds the address
	 * it had when the stand-in began. The neighbor's row holds its current address
	 * once `users.ensure` has run, and Clerk lets the two differ.
	 */
	private async assertFree(email: string): Promise<void> {
		for (const person of DEMO_NEIGHBORS.PEOPLE) {
			const parked = await this.parkedFor(person);
			if (!parked) continue;
			const neighbor = await this.users.withToken(this.accountToken({ parked, person }));
			if (parked.email === email || neighbor?.email === email) {
				throw new Error(
					`That account already stands in for ${person.firstName}. Run seed:standDown for ${person.firstName} first. Nothing was written.`,
				);
			}
		}
	}

	/** The account row parked while somebody stands in for this person. */
	private async parkedFor(person: Person): Promise<Doc<"users"> | null> {
		return await this.ctx.db
			.query("users")
			.withIndex("by_token", (q) =>
				q
					.gte("tokenIdentifier", this.parkedPrefix(person))
					.lt("tokenIdentifier", `${person.tokenIdentifier}${DEMO_STAND_IN.AFTER_SEPARATOR}`),
			)
			.unique();
	}

	private parkedPrefix({ tokenIdentifier }: Person): string {
		return `${tokenIdentifier}${DEMO_STAND_IN.TOKEN_SEPARATOR}`;
	}

	private accountToken({ parked, person }: { parked: Doc<"users">; person: Person }): string {
		return parked.tokenIdentifier.slice(this.parkedPrefix(person).length);
	}
}
