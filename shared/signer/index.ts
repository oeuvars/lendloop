import { SIGNATURE } from "../constants";

/** HMAC-SHA256 signatures shared with n8n and the photos service, written as `v1=<hex>`. */
export class Signer {
	private readonly encoder = new TextEncoder();

	async sign({ message, secret }: { message: string; secret: string }): Promise<string> {
		const key = await crypto.subtle.importKey(
			"raw",
			this.encoder.encode(secret),
			{ name: "HMAC", hash: "SHA-256" },
			false,
			["sign"],
		);
		const digest = await crypto.subtle.sign("HMAC", key, this.encoder.encode(message));
		const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0"));
		return `${SIGNATURE.VERSION}=${hex.join("")}`;
	}

	/**
	 * True when the signature was made with one of the secrets. A missing or
	 * empty secret verifies nothing.
	 */
	async verify({
		message,
		signature,
		secrets,
	}: {
		message: string;
		signature: string | null;
		secrets: readonly (string | undefined)[];
	}): Promise<boolean> {
		if (!signature) return false;
		const received = this.encoder.encode(signature);
		let isMatch = false;
		for (const secret of secrets) {
			if (!secret) continue;
			const expected = this.encoder.encode(await this.sign({ message, secret }));
			// Compared before `isMatch` is read, so no secret is skipped.
			isMatch = this.equals(expected, received) || isMatch;
		}
		return isMatch;
	}

	/** True for a time in whole Unix seconds close enough to this clock, either side. */
	isFresh(timestamp: string | null): boolean {
		if (!timestamp || !/^\d+$/.test(timestamp)) return false;
		const signedAt = Number(timestamp) * SIGNATURE.TIMESTAMP_UNIT_MS;
		return Math.abs(Date.now() - signedAt) <= SIGNATURE.TOLERANCE_MS;
	}

	/** Visits every expected byte whatever differs, so timing says nothing about where. */
	private equals(expected: Uint8Array, received: Uint8Array): boolean {
		let difference = expected.length ^ received.length;
		for (let index = 0; index < expected.length; index++) {
			difference |= expected[index] ^ (received[index] ?? 0);
		}
		return difference === 0;
	}
}
