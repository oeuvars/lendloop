// @vitest-environment node
import { getRedirectUrl, unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "./next.config";

/** What the config answers when a browser asks for this address. */
function answerTo(address: string) {
	const { host } = new URL(address);

	return unstable_getResponseFromNextConfig({ url: address, nextConfig, headers: { host } });
}

describe("the redirect from the former host", () => {
	beforeEach(() => {
		vi.stubEnv("APP_BASE_URL", "https://lendloop.test");
		vi.stubEnv("APP_BASE_URL_PREVIOUS", "https://old.lendloop.test");
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("sends a page to the same path and query, permanently", async () => {
		const response = await answerTo("https://old.lendloop.test/tools/saw?category=garden");

		expect(response.status).toBe(308);
		expect(getRedirectUrl(response)).toBe("https://lendloop.test/tools/saw?category=garden");
	});

	it("sends the front page too", async () => {
		const response = await answerTo("https://old.lendloop.test/");

		expect(response.status).toBe(308);
		expect(getRedirectUrl(response)).toBe("https://lendloop.test/");
	});

	it("leaves a page of the present host alone", async () => {
		const response = await answerTo("https://lendloop.test/tools/saw");

		expect(response.status).toBe(200);
		expect(getRedirectUrl(response)).toBeNull();
	});

	it("leaves the files of Next.js on the former host alone", async () => {
		const response = await answerTo("https://old.lendloop.test/_next/static/chunks/app.js");

		expect(response.status).toBe(200);
		expect(getRedirectUrl(response)).toBeNull();
	});

	it("adds no redirect while the former address is blank", async () => {
		vi.stubEnv("APP_BASE_URL_PREVIOUS", "");

		const response = await answerTo("https://old.lendloop.test/tools/saw");

		expect(response.status).toBe(200);
		expect(getRedirectUrl(response)).toBeNull();
	});

	it("adds no redirect when both addresses name the same host", async () => {
		vi.stubEnv("APP_BASE_URL_PREVIOUS", "https://lendloop.test");

		const response = await answerTo("https://lendloop.test/tools/saw");

		expect(response.status).toBe(200);
		expect(getRedirectUrl(response)).toBeNull();
	});
});
