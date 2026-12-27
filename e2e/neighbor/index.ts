import { clerk, setupClerkTestingToken } from "@clerk/testing/playwright";
import { createPageObjects } from "@clerk/testing/playwright/unstable";
import { expect, type Locator, type Page } from "@playwright/test";
import { APP_ROUTES, PUBLIC_ROUTES } from "../../src/lib/routes/constants";
import { E2E_RUN } from "../constants";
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
		// Clerk navigates by itself once signed in, which in Firefox and WebKit cancels a navigation
		// started meanwhile.
		await expect(async () => {
			await this.page.goto(APP_ROUTES.TOOLS);
		}).toPass({ timeout: E2E_RUN.UI_TIMEOUT_MS });
		const sidebar = this.page.getByRole("button", { name: APP_NAMES.ACCOUNT_BUTTON });
		const phoneBar = this.page.getByRole("button", { name: APP_NAMES.MENU_BUTTON });
		await expect(sidebar.or(phoneBar)).toBeVisible();
	}

	async list({ name, description }: Tool) {
		await this.page.goto(APP_ROUTES.LISTINGS);
		await this.page.getByRole("link", { name: APP_NAMES.NEW_LISTING_LINK, exact: true }).click();
		// An empty My listings page sends the person to `/listings/new?category=...`.
		await this.page.waitForURL(({ pathname }) => pathname === APP_ROUTES.LISTING_NEW);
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

	/** Approves one borrower's request where several wait for the same tool. */
	async approveFrom(toolName: string, { borrower }: { borrower: string }) {
		await this.page.goto(APP_ROUTES.INCOMING);
		// Each request has a row, and every one of them opens all the requests for the tool.
		await this.page.getByRole("main").getByRole("listitem").getByRole("link", { name: toolName }).first().click();
		await this.expectOpened(toolName);
		await this.page.getByRole("button", { name: new RegExp(`^Approve ${borrower}`) }).click();
	}

	/** Declines from the incoming page, through the question it asks first. */
	async decline(toolName: string) {
		await this.page.goto(APP_ROUTES.INCOMING);
		await this.openRow(toolName);
		await this.page.getByRole("button", { name: APP_NAMES.DECLINE_BUTTON }).click();
		await this.page.getByRole("alertdialog").getByRole("button", { name: APP_NAMES.CONFIRM_DECLINE_BUTTON }).click();
		await expect(this.page.getByRole("alertdialog")).toBeHidden();
	}

	/** Calls off the request that waits, from the person's requests. */
	async cancelRequest(toolName: string) {
		await this.openRequest(toolName);
		const cancel = this.page.getByRole("button", { name: APP_NAMES.CANCEL_REQUEST_BUTTON });
		await cancel.click();
		await expect(cancel).toBeHidden();
	}

	async rename({ from, to }: { from: string; to: string }) {
		await this.page.goto(APP_ROUTES.LISTINGS);
		await this.openRow(from);
		await this.page.getByRole("textbox", { name: APP_NAMES.NAME_FIELD }).fill(to);
		await this.page.getByRole("button", { name: APP_NAMES.SAVE_CHANGES_BUTTON }).click();
		await expect(this.page.getByText(APP_NAMES.CHANGES_SAVED)).toBeVisible();
		await this.expectOpened(to);
	}

	async removeListing(toolName: string) {
		await this.page.goto(APP_ROUTES.LISTINGS);
		await this.openRow(toolName);
		await this.hold(this.page.getByRole("button", { name: APP_NAMES.REMOVE_BUTTON }), {
			until: this.page.getByText(APP_NAMES.REMOVED_OUTCOME),
		});
	}

	/** Presses a button that acts only once it has been held down. */
	async hold(button: Locator, { until }: { until: Locator }) {
		await button.hover();
		await this.page.mouse.down();
		await expect(until).toBeVisible();
		await this.page.mouse.up();
	}

	/** Opens a tool from the list of all tools, and says whether it is there. */
	async expectListed(toolName: string, { isListed }: { isListed: boolean }) {
		await this.page.goto(APP_ROUTES.TOOLS);
		const rows = this.page.getByRole("main").getByRole("listitem");
		await expect(rows.first()).toBeVisible();
		await expect(rows.getByRole("link", { name: toolName })).toHaveCount(isListed ? 1 : 0);
	}

	/** Closes the one loan that is out, from its row on Home. */
	async markReturned() {
		await this.page.goto(APP_ROUTES.HOME);
		await this.page.getByRole("button", { name: APP_NAMES.MARK_RETURNED_BUTTON }).click();
	}

	/** Opens a link to a loan with the session the page has, and ends on the loan. */
	async follow(link: string, { toolName }: { toolName: string }) {
		await this.page.goto(link);
		await expect(this.page).toHaveURL(link);
		await this.expectOpened(toolName);
	}

	/** Opens a link without a session, signs in on the page it leads to and ends on the loan. */
	async signInFrom(link: string, { emailAddress, toolName }: { emailAddress: string; toolName: string }) {
		// Gets the form past Clerk's bot protection. `clerk.signIn` does this by itself.
		await setupClerkTestingToken({ page: this.page });
		await this.page.goto(link);
		// Checked before the form, so that a fault of the proxy does not look like one of the form.
		await expect(this.page).toHaveURL(
			({ pathname, searchParams }) =>
				pathname === PUBLIC_ROUTES.SIGN_IN && searchParams.get(SIGN_IN_QUERY.RETURN_ADDRESS) === link,
		);
		const { signIn: form } = createPageObjects({ page: this.page });
		await form.setIdentifier(emailAddress);
		await form.continue();
		await form.enterTestOtpCode();
		await expect(this.page).toHaveURL(link);
		await this.expectOpened(toolName);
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
	async openRow(toolName: string) {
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
