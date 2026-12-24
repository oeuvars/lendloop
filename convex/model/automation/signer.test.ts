import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Signer } from "./signer";

const signer = new Signer();
const message = `1799042400.POST./automation/notifications/claim.{"key":"event:1"}`;

describe("sign", () => {
	// RFC 4231 test case 2, so the expectation does not come from the code under test.
	it("matches the published HMAC-SHA256 vector", async () => {
		await expect(
			signer.sign({ message: "what do ya want for nothing?", secret: "Jefe" }),
		).resolves.toBe("v1=5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
	});
});

describe("verify", () => {
	const verify = async ({
		signature,
		secrets = ["current"],
		signed = message,
	}: {
		signature: string | null;
		secrets?: (string | undefined)[];
		signed?: string;
	}): Promise<boolean> => signer.verify({ message: signed, signature, secrets });

	it("accepts a signature made with the secret", async () => {
		const signature = await signer.sign({ message, secret: "current" });
		await expect(verify({ signature })).resolves.toBe(true);
	});

	it("refuses a message changed by one character", async () => {
		const signature = await signer.sign({ message, secret: "current" });
		const signed = message.replace("event:1", "event:2");
		await expect(verify({ signature, signed })).resolves.toBe(false);
	});

	it("refuses a signature made with another secret", async () => {
		const signature = await signer.sign({ message, secret: "other" });
		await expect(verify({ signature })).resolves.toBe(false);
	});

	it("accepts the current and the previous secret during a rotation", async () => {
		const secrets = ["current", "previous"];
		for (const secret of secrets) {
			const signature = await signer.sign({ message, secret });
			await expect(verify({ signature, secrets })).resolves.toBe(true);
		}
	});

	it("keeps accepting the previous secret when the current one is missing", async () => {
		const signature = await signer.sign({ message, secret: "previous" });
		await expect(verify({ signature, secrets: [undefined, "previous"] })).resolves.toBe(true);
	});

	it("verifies nothing with a missing or empty secret", async () => {
		const signature = await signer.sign({ message, secret: "current" });
		for (const secrets of [[], [undefined], [""], [undefined, ""]]) {
			await expect(verify({ signature, secrets })).resolves.toBe(false);
		}
	});

	it("refuses a header that is not exactly v1 and the digest", async () => {
		const signature = await signer.sign({ message, secret: "current" });
		const digest = signature.slice("v1=".length);
		const malformed = [
			null,
			"",
			digest,
			`v2=${digest}`,
			`V1=${digest}`,
			`v1=${digest.toUpperCase()}`,
			` ${signature}`,
			`${signature}, ${signature}`,
			"v1=",
		];
		for (const header of malformed) {
			await expect(verify({ signature: header })).resolves.toBe(false);
		}
	});

	it("refuses a signature that is too short or too long", async () => {
		const signature = await signer.sign({ message, secret: "current" });
		await expect(verify({ signature: signature.slice(0, -1) })).resolves.toBe(false);
		await expect(verify({ signature: `${signature}0` })).resolves.toBe(false);
	});
});

describe("isFresh", () => {
	const now = Date.parse("2027-01-04T06:00:00Z");
	const seconds = now / 1000;

	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(now);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("accepts 300 seconds either side and refuses 301", () => {
		expect(signer.isFresh(String(seconds))).toBe(true);
		expect(signer.isFresh(String(seconds - 300))).toBe(true);
		expect(signer.isFresh(String(seconds + 300))).toBe(true);
		expect(signer.isFresh(String(seconds - 301))).toBe(false);
		expect(signer.isFresh(String(seconds + 301))).toBe(false);
	});

	it("refuses anything but whole Unix seconds as decimal digits", () => {
		const refused = [
			null,
			"",
			String(now),
			new Date(now).toISOString(),
			`${seconds}.0`,
			`+${seconds}`,
			` ${seconds}`,
			`0x${seconds.toString(16)}`,
		];
		for (const timestamp of refused) {
			expect(signer.isFresh(timestamp)).toBe(false);
		}
	});
});
