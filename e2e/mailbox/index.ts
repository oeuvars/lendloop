import { expect, type APIRequestContext } from "@playwright/test";
import { MAILPIT } from "../constants";
import type { Email } from "../types";

type SearchResult = {
	messages: { To: { Address: string }[] | null; Subject: string }[];
};

/** The messages Mailpit caught. */
export class Mailbox {
	private readonly request: APIRequestContext;
	private readonly arrived: Email[] = [];

	constructor(request: APIRequestContext) {
		this.request = request;
	}

	/** Waits until exactly one message has this recipient and subject. */
	async expectOne(email: Email) {
		await expect
			.poll(() => this.count(email), {
				message: `"${email.subject}" to ${email.recipient}`,
				timeout: MAILPIT.DELIVERY_TIMEOUT_MS,
			})
			.toBe(1);
		this.arrived.push(email);
	}

	/** A second copy can land after the first one ended its wait, so count them all again. */
	async expectNoDuplicates() {
		for (const email of this.arrived) {
			expect(await this.count(email), `copies of "${email.subject}" to ${email.recipient}`).toBe(1);
		}
	}

	private async count({ recipient, subject }: Email) {
		const response = await this.request.get(MAILPIT.SEARCH_URL, { params: { query: `to:${recipient}` } });
		await expect(response).toBeOK();
		const { messages }: SearchResult = await response.json();

		// The search matches substrings, so compare both fields exactly.
		return messages.filter(
			(message) => message.Subject === subject && message.To?.some(({ Address }) => Address === recipient),
		).length;
	}
}
