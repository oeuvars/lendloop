/**
 * How the check talks to the loan-events webhook.
 */
export const WEBHOOK_CHECK = {
	/** Webhook of the local profile. */
	DEFAULT_URL: "http://localhost:5678/webhook/loan-events",

	/** Header that carries the signature. */
	SIGNATURE_HEADER: "X-LendLoop-Signature",

	/** Prefix that names the signature scheme. */
	SIGNATURE_VERSION: "v1",

	/**
	 * How far from now a stale or early `sentAt` is (in seconds). The receiver allows 300.
	 * The margin keeps the clock of a container VM from turning a refusal into a pass.
	 */
	STALE_SECONDS: 330,

	/** Longest wait for an answer (in milliseconds). */
	TIMEOUT_MS: 10_000,

	/** Status of a delivery the webhook takes on. */
	ACCEPTED: 202,

	/** Status of a delivery the webhook refuses, with an empty body. */
	REFUSED: 401,
} as const;
