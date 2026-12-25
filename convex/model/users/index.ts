import type { UserIdentity } from "convex/server";
import type { Lender, Neighbor, Profile } from "../../../shared/types";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { USER_DEFAULTS } from "../../constants";
import { refuse } from "../../lib/errors";
import type { AuditLog } from "../audit";
import type { Actor } from "../types";

export class Users<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly actor: Actor;
	private readonly audit: AuditLog<Ctx>;

	constructor({ ctx, actor, audit }: { ctx: Ctx; actor?: Actor; audit: AuditLog<Ctx> }) {
		this.ctx = ctx;
		this.actor = actor;
		this.audit = audit;
	}

	async withToken(tokenIdentifier: string): Promise<Doc<"users"> | null> {
		return await this.ctx.db
			.query("users")
			.withIndex("by_token", (q) => q.eq("tokenIdentifier", tokenIdentifier))
			.unique();
	}

	async find(userId: Id<"users">): Promise<Doc<"users">> {
		const user = await this.ctx.db.get(userId);
		if (!user) refuse("NOT_FOUND");
		return user;
	}

	/**
	 * Creates the caller's row on first sight and refreshes the name and address
	 * afterwards. It never changes `role`.
	 */
	async ensure(this: Users<MutationCtx>, identity: UserIdentity): Promise<Profile> {
		const email = identity.email?.trim();
		// Without an address the user could never be notified.
		if (!email) refuse("INVALID_INPUT");
		// Other users see these, so a missing name is never taken from the address.
		// Cut by code point. Half a surrogate pair cannot be stored.
		const firstName =
			Array.from(identity.givenName?.trim() ?? "")
				.slice(0, USER_DEFAULTS.FIRST_NAME_MAX_LENGTH)
				.join("")
				.trim() || USER_DEFAULTS.FIRST_NAME;
		const [initial] = identity.familyName?.trim() ?? "";
		const lastInitial = initial?.toUpperCase() ?? USER_DEFAULTS.LAST_INITIAL;

		const user = await this.withToken(identity.tokenIdentifier);
		if (!user) {
			const created = {
				tokenIdentifier: identity.tokenIdentifier,
				firstName,
				lastInitial,
				email,
				role: "user" as const,
				isTrustedLender: false,
			};
			await this.ctx.db.insert("users", created);
			return this.profile(created);
		}

		const changes: Partial<Pick<Doc<"users">, "firstName" | "lastInitial" | "email">> = {};
		if (user.firstName !== firstName) changes.firstName = firstName;
		if (user.lastInitial !== lastInitial) changes.lastInitial = lastInitial;
		if (user.email !== email) changes.email = email;
		if (Object.keys(changes).length > 0) await this.ctx.db.patch(user._id, changes);
		return this.profile({ ...user, ...changes });
	}

	me(): Profile {
		return this.profile(this.signedIn);
	}

	async markTrusted(
		this: Users<MutationCtx>,
		{ userId, isTrustedLender }: { userId: Id<"users">; isTrustedLender: boolean },
	): Promise<null> {
		const user = await this.find(userId);
		if (user.isTrustedLender === isTrustedLender) return null;
		await this.ctx.db.patch(userId, { isTrustedLender });
		await this.audit.record({
			action: isTrustedLender ? "lender.trusted" : "lender.untrusted",
			target: { type: "users", id: userId },
		});
		return null;
	}

	/**
	 * The one user with that address. It throws when no user has the address and when
	 * more than one does. It reads the whole table, which is acceptable only because
	 * every caller is reached from the CLI alone.
	 */
	async withEmail(email: string): Promise<Doc<"users">> {
		const matches = await this.ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), email))
			.take(2);
		if (matches.length === 0) throw new Error("No user has that email address.");
		if (matches.length > 1) {
			throw new Error("More than one user has that email address. Nothing was written.");
		}
		return matches[0];
	}

	/** The one way to grant the admin role. It is reachable from the CLI only. */
	async promote(this: Users<MutationCtx>, email: string): Promise<null> {
		const user = await this.withEmail(email);
		await this.ctx.db.patch(user._id, { role: "admin" });
		return null;
	}

	neighbor({ firstName, lastInitial }: Doc<"users">): Neighbor {
		return { firstName, lastInitial };
	}

	lender(user: Doc<"users">): Lender {
		return { ...this.neighbor(user), isTrustedLender: user.isTrustedLender };
	}

	private profile({
		firstName,
		lastInitial,
		email,
		role,
		isTrustedLender,
	}: Omit<Doc<"users">, "_id" | "_creationTime">): Profile {
		return { firstName, lastInitial, email, role, isTrustedLender };
	}

	private get signedIn(): Doc<"users"> {
		if (!this.actor) refuse("UNAUTHENTICATED");
		return this.actor;
	}
}
