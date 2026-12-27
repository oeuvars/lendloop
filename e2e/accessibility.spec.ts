import { APP_ROUTES } from "../src/lib/routes/constants";
import { AccessibilityScan } from "./accessibility";
import { DEMO_BOARD, PAGE_SETS, TAGS } from "./constants";
import { test } from "./fixtures";

test("the public pages pass the accessibility scan", { tag: TAGS.SIGNED_OUT }, async ({ page }) => {
	const scan = new AccessibilityScan(page);

	for (const path of PAGE_SETS.PUBLIC) {
		await page.goto(path);
		await scan.expectNoViolations(path);
	}
});

test("a neighbor's pages pass the accessibility scan", async ({ people }) => {
	const person = await people.standIn(DEMO_BOARD.BUSY_LENDER);
	const page = people.page(person.neighbor);
	const scan = new AccessibilityScan(page);

	for (const path of PAGE_SETS.NEIGHBOR) {
		await page.goto(path);
		await scan.expectNoViolations(path);
	}

	for (const path of PAGE_SETS.WITH_DETAIL) {
		await page.goto(path);
		const row = page.getByRole("main").getByRole("listitem").getByRole("link").first();
		if (!(await row.isVisible())) continue;
		await row.click();
		await page.waitForURL(({ pathname }) => pathname.startsWith(`${path}/`));
		await scan.expectNoViolations(`${path}/[id]`);
	}
});

test("the admin pages pass the accessibility scan", async ({ people }) => {
	const admin = await people.joinAsAdmin();
	const page = people.page(admin.neighbor);
	const scan = new AccessibilityScan(page);

	for (const path of PAGE_SETS.ADMIN) {
		await page.goto(path);
		await scan.expectNoViolations(path);
	}

	await page.goto(APP_ROUTES.HOME);
	await scan.expectNoViolations("an admin's Home");
});
