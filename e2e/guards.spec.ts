import { expect } from "@playwright/test";
import { APP_ROUTES, PUBLIC_ROUTES } from "../src/lib/routes/constants";
import { PAGE_SETS, TAGS } from "./constants";
import { test } from "./fixtures";
import { APP_NAMES } from "./neighbor/constants";

test("a signed-out reader is sent to sign in from every signed-in page", { tag: TAGS.SIGNED_OUT }, async ({ page }) => {
	for (const path of Object.values(APP_ROUTES)) {
		await page.goto(path);
		await expect(page, path).toHaveURL(({ pathname }) => pathname === PUBLIC_ROUTES.SIGN_IN);
	}
});

test("a neighbor without the role is refused every admin page", async ({ people }) => {
	const neighbor = await people.join("borrower");
	const page = people.page(neighbor.neighbor);

	for (const path of PAGE_SETS.ADMIN) {
		await page.goto(path);
		await expect(page.getByRole("heading", { name: APP_NAMES.ADMIN_REFUSAL }), path).toBeVisible();
	}
});

test("every response carries the security headers", { tag: TAGS.SIGNED_OUT }, async ({ request }) => {
	const response = await request.get(PUBLIC_ROUTES.HOME);
	const headers = response.headers();

	expect(headers["x-content-type-options"]).toBe("nosniff");
	expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
	expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
});
