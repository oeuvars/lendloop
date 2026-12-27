import { expect, test } from "@playwright/test";
import { E2E_RUN, VISUAL } from "./constants";
import { expectContent } from "./readiness";

/** The addresses to draw, the style guide's on the development server. */
const pages = [
	...Object.entries(VISUAL.APP_PATHS).map(([name, path]) => ({ name, address: path as string })),
	...Object.entries(VISUAL.STYLE_GUIDE_PATHS).map(([name, path]) => ({
		name,
		address: `${E2E_RUN.STYLE_GUIDE_ADDRESS}${path}`,
	})),
];

for (const [screen, viewport] of Object.entries(VISUAL.SCREENS)) {
	for (const colorScheme of ["light", "dark"] as const) {
		test.describe(`on a ${screen} screen, ${colorScheme}`, () => {
			test.use({ viewport, colorScheme, contextOptions: { reducedMotion: "reduce" } });

			for (const { name, address } of pages) {
				test(`${name} looks as committed`, async ({ page }) => {
					await page.clock.setFixedTime(new Date(VISUAL.CLOCK));
					await page.goto(address);
					await expectContent(page);

					await expect(page).toHaveScreenshot(`${name}-${screen}-${colorScheme}.png`, {
						fullPage: true,
						animations: "disabled",
						// Clerk draws the sign-in form, and changes it without telling anyone.
						mask: [page.locator(".cl-rootBox")],
						stylePath: VISUAL.STYLE_FILE,
						maxDiffPixelRatio: VISUAL.MAX_DIFF_PIXEL_RATIO,
					});
				});
			}
		});
	}
}
