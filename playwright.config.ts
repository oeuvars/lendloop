import { defineConfig, devices } from "@playwright/test";
import { E2E_RUN } from "./e2e/constants";

export default defineConfig({
	testDir: "e2e",
	outputDir: E2E_RUN.OUTPUT_DIR,
	globalSetup: "./e2e/global-setup.ts",
	workers: 1,
	fullyParallel: false,
	// A retry would hide a duplicate or lost email.
	retries: 0,
	forbidOnly: Boolean(process.env.CI),
	timeout: E2E_RUN.TEST_TIMEOUT_MS,
	expect: { timeout: E2E_RUN.UI_TIMEOUT_MS },
	reporter: "list",
	use: {
		baseURL: E2E_RUN.APP_ADDRESS,
		actionTimeout: E2E_RUN.UI_TIMEOUT_MS,
		screenshot: "only-on-failure",
		// A trace records session tokens.
		trace: "off",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: E2E_RUN.APP_ADDRESS,
		reuseExistingServer: true,
		timeout: E2E_RUN.SERVER_START_TIMEOUT_MS,
	},
});
