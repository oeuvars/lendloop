import { clerk } from "@clerk/testing/playwright";
import { expect, type Page } from "@playwright/test";
import { APP_ROUTES, PUBLIC_ROUTES } from "../../src/lib/routes/constants";
import type { Tool } from "../types";
import { APP_NAMES } from "./constants";

/** One signed-in person driving one page. */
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
		await expect(this.page.getByRole("heading", { name: APP_NAMES.TOOLS_HEADING, level: 1 })).toBeVisible();
	}

	async list({ name, description }: Tool) {
		await this.page.goto(APP_ROUTES.LISTINGS);
		await this.page.getByRole("button", { name: APP_NAMES.OPEN_LISTING_FORM_BUTTON }).click();
		await this.page.getByRole("textbox", { name: APP_NAMES.NAME_FIELD }).fill(name);
		await this.choose({ field: APP_NAMES.CATEGORY_FIELD, option: APP_NAMES.CATEGORY_OPTION });
		await this.choose({ field: APP_NAMES.CONDITION_FIELD, option: APP_NAMES.CONDITION_OPTION });
		await this.page.getByRole("textbox", { name: APP_NAMES.DESCRIPTION_FIELD }).fill(description);
		await this.page.getByRole("button", { name: APP_NAMES.SAVE_LISTING_BUTTON, exact: true }).click();
		await expect(this.row(name)).toBeVisible();
	}

	/** Asks for the first free day. */
	async request(toolName: string) {
		await this.page.goto(APP_ROUTES.TOOLS);
		await this.page.getByRole("link", { name: toolName }).click();
		await this.page.getByRole("grid").first().getByRole("button", { disabled: false }).first().click();
		await this.page.getByRole("button", { name: APP_NAMES.SEND_REQUEST_BUTTON }).click();
		await expect(this.page.getByText(APP_NAMES.REQUEST_SENT_NOTICE)).toBeVisible();
	}

	async openRequest(toolName: string) {
		await this.page.goto(APP_ROUTES.REQUESTS);
		await expect(this.row(toolName)).toBeVisible();
	}

	async approve(toolName: string) {
		await this.page.goto(APP_ROUTES.INCOMING);
		await this.row(toolName).getByRole("button", { name: APP_NAMES.APPROVE_BUTTON }).click();
	}

	/** Acts on the incoming page that `approve` left open. */
	async markReturned(toolName: string) {
		await this.row(toolName).getByRole("button", { name: APP_NAMES.MARK_RETURNED_BUTTON }).click();
	}

	async expectToSee(text: string) {
		await expect(this.page.getByText(text).first()).toBeVisible();
	}

	/** Reads the whole document, so a link target or hidden node counts as seen. */
	async expectNotToSee(text: string) {
		expect(await this.page.content()).not.toContain(text);
	}

	/** Scoped to the main region so a toast that names the tool does not match. */
	private row(toolName: string) {
		return this.page.getByRole("main").getByRole("listitem").filter({ hasText: toolName });
	}

	private async choose({ field, option }: { field: string; option: string }) {
		await this.page.getByRole("combobox", { name: field }).click();
		await this.page.getByRole("option", { name: option, exact: true }).click();
	}
}
