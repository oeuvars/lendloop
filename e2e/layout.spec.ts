import { expect, type Page } from "@playwright/test";
import { NAVIGATION } from "../src/components/ui/constants";
import { APP_ROUTES } from "../src/lib/routes/constants";
import { DEMO_BOARD, LAYOUT, PAGE_SETS } from "./constants";
import { test } from "./fixtures";
import { APP_NAMES } from "./neighbor/constants";

/** A page wider than its screen scrolls sideways, which no page of the app should. */
async function expectToFit(page: Page, label: string) {
	await expect(page.getByRole("heading").first()).toBeVisible();
	await page.waitForLoadState("networkidle");
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect.soft(overflow, `${label} at ${page.viewportSize()?.width}px`).toBeLessThanOrEqual(0);
}

test("no page scrolls sideways on a phone", async ({ people, page }) => {
	const person = await people.standIn(DEMO_BOARD.BUSY_LENDER);
	const sizes = [page.viewportSize(), LAYOUT.NARROWEST];

	for (const size of sizes) {
		if (!size) throw new Error("The project names no screen size.");
		await page.setViewportSize(size);
		for (const path of PAGE_SETS.PUBLIC) {
			await page.goto(path);
			await expectToFit(page, path);
		}
		const signedIn = people.page(person.neighbor);
		await signedIn.setViewportSize(size);
		for (const path of PAGE_SETS.NEIGHBOR) {
			await signedIn.goto(path);
			await expectToFit(signedIn, path);
		}
	}
});

test("the phone menu reaches every section", async ({ people }) => {
	const person = await people.join("borrower");
	const page = people.page(person.neighbor);
	const sections = [APP_ROUTES.TOOLS, APP_ROUTES.LISTINGS, APP_ROUTES.REQUESTS, APP_ROUTES.INCOMING];
	const menu = page.getByRole("dialog", { name: NAVIGATION.MENU_TITLE });

	for (const path of sections) {
		await page.goto(APP_ROUTES.HOME);
		await page.getByRole("button", { name: APP_NAMES.MENU_BUTTON }).click();
		await menu.locator(`a[href="${path}"]`).click();
		await expect(page).toHaveURL(({ pathname }) => pathname === path);
		await expect(menu).toBeHidden();
	}
});
