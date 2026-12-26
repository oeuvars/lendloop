import { expect, type APIRequestContext } from "@playwright/test";
import { MAILPIT } from "../constants";
import type { Email } from "../types";

type SearchResult = {
	messages: { ID: string; To: { Address: string }[] | null; Subject: string }[];
};

type CaughtMessage = { Text: string };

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

	/** The address that the text part of the message links to. */
	async linkIn(email: Email) {
		const [found] = await this.find(email);
		if (!found) throw new Error(`No message "${email.subject}" to ${email.recipient}.`);
		const response = await this.request.get(`${MAILPIT.MESSAGE_URL}${found.ID}`);
		await expect(response).toBeOK();
		const { Text: text }: CaughtMessage = await response.json();
		const link = text.match(MAILPIT.LINK_PATTERN)?.[0];
		if (!link) throw new Error(`No link in "${email.subject}" to ${email.recipient}.`);

		return link;
	}

	private async count(email: Email) {
		return (await this.find(email)).length;
	}

	private async find({ recipient, subject }: Email) {
		const response = await this.request.get(MAILPIT.SEARCH_URL, { params: { query: `to:${recipient}` } });
		await expect(response).toBeOK();
		const { messages }: SearchResult = await response.json();

		// The search matches substrings, so compare both fields exactly.
		return messages.filter(
			(message) => message.Subject === subject && message.To?.some(({ Address }) => Address === recipient),
		);
	}
}
