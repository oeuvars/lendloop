// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnvFile } from "../env-file/index.ts";
import type { ConvexCli } from "./convex-cli.ts";
import { ConvexSetup } from "./convex-setup.ts";
import { SigningSecrets } from "./signing-secrets.ts";

/** What `.env` holds once the README's steps are done, pictures aside. */
const base: Record<string, string> = {
	CLERK_JWT_ISSUER_DOMAIN: "https://clerk.test",
	APP_BASE_URL: "http://localhost:3000",
	N8N_LOAN_EVENTS_WEBHOOK_URL: "http://n8n:5678/webhook/loan-events",
	CONVEX_TO_N8N_SECRET: "a".repeat(64),
	N8N_TO_CONVEX_SECRET: "b".repeat(64),
	CONVEX_SELF_HOSTED_URL: "http://127.0.0.1:3210",
	CONVEX_SELF_HOSTED_ADMIN_KEY: "admin|key",
};
const photos = { PHOTOS_URL: "https://lendloop.test/photos", PHOTOS_SECRET: "c".repeat(64) };

const run = vi.fn<ConvexCli["run"]>(async () => {});

beforeEach(() => {
	run.mockClear();
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => new Response("1")),
	);
});

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

/** Runs the setup on these values, with no file read and no CLI started. */
function setUp(values: Record<string, string>): Promise<string[]> {
	const envFile: Pick<EnvFile, "get"> = { get: (name) => values[name] ?? "" };
	vi.spyOn(EnvFile, "read").mockReturnValue(envFile as EnvFile);
	return new ConvexSetup(new SigningSecrets(), { run }).run();
}

/** The names removed from the deployment. */
function removed(): string[] {
	return run.mock.calls
		.map(([{ args }]) => args)
		.filter((args) => args.includes("remove"))
		.map((args) => args[args.length - 1]);
}

describe("ConvexSetup", () => {
	it("sets the two settings of the photos service and hides the secret", async () => {
		await setUp({ ...base, ...photos });

		const [{ input, secrets }] = run.mock.calls[0];
		expect(input).toContain(`PHOTOS_URL='${photos.PHOTOS_URL}'\n`);
		expect(input).toContain(`PHOTOS_SECRET='${photos.PHOTOS_SECRET}'\n`);
		expect(secrets).toContain(photos.PHOTOS_SECRET);
		expect(removed()).toEqual(["N8N_TO_CONVEX_SECRET_PREVIOUS"]);
	});

	it("takes them off the deployment when blank", async () => {
		await setUp(base);

		expect(run.mock.calls[0][0].input).not.toContain("PHOTOS");
		expect(removed()).toEqual(["N8N_TO_CONVEX_SECRET_PREVIOUS", "PHOTOS_URL", "PHOTOS_SECRET"]);
	});

	it.each(Object.entries(photos))("refuses %s alone", async (name, value) => {
		await expect(setUp({ ...base, [name]: value })).rejects.toThrow(
			"Set both PHOTOS_URL and PHOTOS_SECRET in .env, or leave both blank.",
		);
		expect(run).not.toHaveBeenCalled();
	});
});
