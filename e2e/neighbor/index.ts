import { clerk } from "@clerk/testing/playwright";
import { expect, type Page } from "@playwright/test";
import { APP_ROUTES, PUBLIC_ROUTES } from "../../src/lib/routes/constants";
import type { Tool } from "../types";
import { APP_NAMES, SIGN_IN_QUERY } from "./constants";

/** One person driving one page, signed in or not. */
export class Neighbor {
	private readonly page: Page;

	constructor(page: Page) {
		this.page = page;
	}

	/** Ends on a signed-in page, whose first load creates the person's Convex account. */
	async signIn(emailAddress: string) {
		await this.page.goto(PUBLIC_ROUTES.HOME);
		await clerk.signIn({ page: this.page, emailAddress });
		await this.page.goto(APP_ROUTES.TOOLS);
		await expect(this.page.getByRole("button", { name: APP_NAMES.ACCOUNT_BUTTON })).toBeVisible();
	}

	async list({ name, description }: Tool) {
		await this.page.goto(APP_ROUTES.LISTINGS);
		await this.page.getByRole("link", { name: APP_NAMES.NEW_LISTING_LINK, exact: true }).click();
		// Until the address changes, the person's first listing is open with the same fields.
		await this.page.waitForURL(APP_ROUTES.LISTING_NEW);
		await this.page.getByRole("textbox", { name: APP_NAMES.NAME_FIELD }).fill(name);
		await this.choose({ field: APP_NAMES.CATEGORY_FIELD, option: APP_NAMES.CATEGORY_OPTION });
		await this.choose({ field: APP_NAMES.CONDITION_FIELD, option: APP_NAMES.CONDITION_OPTION });
		await this.page.getByRole("textbox", { name: APP_NAMES.DESCRIPTION_FIELD }).fill(description);
		await this.page.getByRole("button", { name: APP_NAMES.SAVE_LISTING_BUTTON, exact: true }).click();
		await this.expectOpened(name);
	}

	/** Asks for the first free day. */
	async request(toolName: string) {
		await this.page.goto(APP_ROUTES.TOOLS);
		// The row is pressed before a day is chosen, because opening it drops a day chosen before.
		await this.openRow(toolName);
		await this.page.getByRole("grid").getByRole("button", { disabled: false }).first().click();
		await this.page.getByRole("button", { name: APP_NAMES.SEND_REQUEST_BUTTON }).click();
		await expect(this.page.getByRole("heading", { name: APP_NAMES.REQUEST_SENT_HEADING })).toBeVisible();
	}

	async openRequest(toolName: string) {
		await this.page.goto(APP_ROUTES.REQUESTS);
		await this.openRow(toolName);
	}

	async approve(toolName: string) {
		await this.page.goto(APP_ROUTES.INCOMING);
		await this.openRow(toolName);
		await this.page.getByRole("button", { name: APP_NAMES.APPROVE_BUTTON }).click();
	}

	/** Acts on the loan that `approve` left open. */
	async markReturned() {
		await this.page.getByRole("button", { name: APP_NAMES.MARK_RETURNED_BUTTON }).click();
	}

	/**
	 * Opens an address that leads to a loan and ends on the loan's page. `to` is the address of that page,
	 * where it differs from the one opened, as after a sign-in.
	 */
	async follow(address: string, { to = address, toolName }: { to?: string; toolName: string }) {
		await this.page.goto(address);
		await expect(this.page).toHaveURL(to);
		await this.expectOpened(toolName);
	}

	/** Opens a link without a session. Returns the address of the sign-in page, which keeps the link. */
	async followSignedOut(link: string) {
		await this.page.goto(link);
		await expect(this.page).toHaveURL(
			({ pathname, searchParams }) =>
				pathname === PUBLIC_ROUTES.SIGN_IN && searchParams.get(SIGN_IN_QUERY.RETURN_ADDRESS) === link,
		);

		return this.page.url();
	}

	/** An email address the app shows is a link with the address as its text. */
	async expectToSee(emailAddress: string) {
		await expect(this.page.getByRole("link", { name: emailAddress, exact: true })).toBeVisible();
	}

	/** Reads the whole document, so a link target or hidden node counts as seen. */
	async expectNotToSee(text: string) {
		expect(await this.page.content()).not.toContain(text);
	}

	/** Looks only in the list items of `main`, because a loan's facts link to the tool by name too. */
	private async openRow(toolName: string) {
		await this.page.getByRole("main").getByRole("listitem").getByRole("link", { name: toolName }).click();
		await this.expectOpened(toolName);
	}

	/** The name of the tool is the `h1` only once the address names what is opened. */
	private async expectOpened(toolName: string) {
		await expect(this.page.getByRole("heading", { name: toolName, level: 1 })).toBeVisible();
	}

	private async choose({ field, option }: { field: string; option: string }) {
		await this.page.getByRole("combobox", { name: field }).click();
		await this.page.getByRole("option", { name: option, exact: true }).click();
	}
}
