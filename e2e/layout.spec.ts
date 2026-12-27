import { expect, type Page } from "@playwright/test";
import { NAVIGATION } from "../src/components/ui/constants";
import { APP_ROUTES } from "../src/lib/routes/constants";
import { DEMO_BOARD, E2E_RUN, LAYOUT, PAGE_SETS, TAGS, VISUAL } from "./constants";
import { test } from "./fixtures";
import { APP_NAMES } from "./neighbor/constants";
import { expectContent } from "./readiness";

/** A page wider than its screen scrolls sideways, which no page of the app should. */
async function expectToFit(page: Page, label: string) {
	await expectContent(page);
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect.soft(overflow, `${label} at ${page.viewportSize()?.width}px`).toBeLessThanOrEqual(0);
}

/** Opens each address at the device's width and at the narrowest one the app supports. */
async function expectEachToFit(page: Page, addresses: readonly string[]) {
	for (const size of [page.viewportSize(), LAYOUT.NARROWEST]) {
		if (!size) throw new Error("The project names no screen size.");
		await page.setViewportSize(size);
		for (const address of addresses) {
			await page.goto(address);
			await expectToFit(page, address);
		}
	}
}

test("no public page scrolls sideways on a phone", { tag: TAGS.SIGNED_OUT }, async ({ page }) => {
	await expectEachToFit(page, PAGE_SETS.PUBLIC);
});

// The sample pages draw the signed-in design without a session, so WebKit reaches them too.
test("no sample page scrolls sideways on a phone", { tag: TAGS.SIGNED_OUT }, async ({ page }) => {
	const addresses = Object.values(VISUAL.STYLE_GUIDE_PATHS).map((path) => `${E2E_RUN.STYLE_GUIDE_ADDRESS}${path}`);
	await expectEachToFit(page, addresses);
});

test("no signed-in page scrolls sideways on a phone", async ({ people }) => {
	const person = await people.standIn(DEMO_BOARD.BUSY_LENDER);
	await expectEachToFit(people.page(person.neighbor), PAGE_SETS.NEIGHBOR);
});

test("the phone menu reaches every section", async ({ people }) => {
	const person = await people.join("borrower");
	const page = people.page(person.neighbor);
	const sections = [APP_ROUTES.TOOLS, APP_ROUTES.LISTINGS, APP_ROUTES.REQUESTS, APP_ROUTES.INCOMING];
	const menu = page.getByRole("dialog", { name: NAVIGATION.MENU_TITLE });

	for (const path of sections) {
		await page.goto(APP_ROUTES.HOME);
		// The frame is drawn again once the account has loaded, which would close a menu opened before.
		await expectContent(page);
		await page.getByRole("button", { name: APP_NAMES.MENU_BUTTON }).click();
		await menu.locator(`a[href="${path}"]`).click();
		await expect(page).toHaveURL(({ pathname }) => pathname === path);
		await expect(menu).toBeHidden();
	}
});
