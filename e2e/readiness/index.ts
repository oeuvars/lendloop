import { expect, type Page } from "@playwright/test";

/**
 * Waits until a page shows its content. It does not wait for the network to go idle, which a page
 * with a sign-in client on it may never do.
 */
export async function expectContent(page: Page) {
	await expect(page.getByRole("heading").first()).toBeVisible();
	await expect(page.locator('[data-slot="skeleton"]:visible')).toHaveCount(0);
	await page.evaluate(() => document.fonts.ready.then(() => undefined));
}
