import { createClerkClient } from "@clerk/nextjs/server";
import { TEST_PEOPLE } from "../constants";
import type { Role } from "../types";

/** The Clerk users of one run. It remembers each one it made so it can remove them. */
export class Accounts {
	private readonly client = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
	private readonly userIds: string[] = [];
	private readonly suffix: string;

	constructor({ suffix }: { suffix: string }) {
		this.suffix = suffix;
	}

	/** Creates a user without a password and returns their email address. */
	async make(role: Role) {
		const emailAddress = `${role}-${this.suffix}+clerk_test@example.com`;
		const user = await this.client.users.createUser({
			emailAddress: [emailAddress],
			firstName: TEST_PEOPLE.FIRST_NAME[role],
			lastName: TEST_PEOPLE.LAST_NAME,
			skipPasswordRequirement: true,
		});
		this.userIds.push(user.id);

		return emailAddress;
	}

	/** Tries every user, then reports the ones that could not be deleted. */
	async removeAll() {
		const outcomes = await Promise.allSettled(this.userIds.map((userId) => this.client.users.deleteUser(userId)));
		const failures = outcomes.flatMap((outcome) => (outcome.status === "rejected" ? [outcome.reason] : []));

		if (failures.length > 0) throw new AggregateError(failures, "Some Clerk test users were not deleted.");
	}
}
