import { defineConfig, devices } from "@playwright/test";
import { E2E_RUN } from "./e2e/constants";

/** What a second browser engine runs: one whole loan and the guards around it. */
const CROSS_BROWSER = ["lending.spec.ts", "guards.spec.ts"];

/** What a phone runs: one whole loan and the layout at its width. */
const PHONE = ["lending.spec.ts", "layout.spec.ts"];

export default defineConfig({
	testDir: "e2e",
	outputDir: E2E_RUN.OUTPUT_DIR,
	snapshotPathTemplate: "{testDir}/screenshots/{arg}{ext}",
	globalSetup: "./e2e/global-setup.ts",
	workers: 1,
	fullyParallel: false,
	// A retry would hide a duplicate or lost email.
	retries: 0,
	forbidOnly: Boolean(process.env.CI),
	timeout: E2E_RUN.TEST_TIMEOUT_MS,
	globalTimeout: E2E_RUN.RUN_TIMEOUT_MS,
	maxFailures: E2E_RUN.MAX_FAILURES,
	expect: { timeout: E2E_RUN.UI_TIMEOUT_MS },
	reporter: "list",
	use: {
		baseURL: E2E_RUN.APP_ADDRESS,
		actionTimeout: E2E_RUN.UI_TIMEOUT_MS,
		navigationTimeout: E2E_RUN.UI_TIMEOUT_MS,
		screenshot: "only-on-failure",
		// A trace records session tokens.
		trace: "off",
	},
	projects: [
		// First, before any other test changes what the board holds.
		{ name: "visual", testMatch: "visual.spec.ts", use: { ...devices["Desktop Chrome"] } },
		{ name: "chromium", testIgnore: ["visual.spec.ts", "layout.spec.ts"], use: { ...devices["Desktop Chrome"] } },
		{ name: "firefox", testMatch: CROSS_BROWSER, use: { ...devices["Desktop Firefox"] } },
		{ name: "webkit", testMatch: CROSS_BROWSER, use: { ...devices["Desktop Safari"] } },
		{ name: "android", testMatch: PHONE, use: { ...devices["Pixel 7"] } },
		{ name: "iphone", testMatch: PHONE, use: { ...devices["iPhone 15"] } },
	],
	// The workflow builds the app first. The development server is there for the style guide alone.
	webServer: [
		{
			command: "pnpm start",
			url: E2E_RUN.APP_ADDRESS,
			reuseExistingServer: true,
			timeout: E2E_RUN.SERVER_START_TIMEOUT_MS,
		},
		{
			command: "pnpm dev --port 3001",
			url: `${E2E_RUN.STYLE_GUIDE_ADDRESS}/styleguide`,
			reuseExistingServer: true,
			timeout: E2E_RUN.SERVER_START_TIMEOUT_MS,
		},
	],
});
