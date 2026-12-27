import { test as base } from "@playwright/test";
import { Mailbox } from "./mailbox";
import { People } from "./people";

/** The test function of every spec: it signs people in and removes them afterwards. */
export const test = base.extend<{ people: People; mailbox: Mailbox }>({
	people: async ({ browser }, provide) => {
		const people = new People({ browser });
		await provide(people);
		await people.leave();
	},
	mailbox: async ({ request }, provide) => {
		await provide(new Mailbox(request));
	},
});
