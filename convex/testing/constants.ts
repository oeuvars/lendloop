/**
 * Fixed values of the test world. The header names and the signature scheme are
 * spelled out here on purpose, so a change to the wire contract fails a test.
 */
export const TEST_WORLD = {
	/** Instant at which the fake clock starts. 11:30 on 2027-01-04 in Asia/Kolkata. */
	NOW: "2027-01-04T06:00:00Z",

	/** 23:59 on 2027-01-04 in Asia/Kolkata. */
	LAST_MINUTE: "2027-01-04T18:29:00Z",

	/** 00:00 on 2027-01-05 in Asia/Kolkata, while it is still 2027-01-04 in UTC. */
	MIDNIGHT: "2027-01-04T18:30:00Z",

	/** Issuer of the identities the tests sign in with. */
	ISSUER: "https://clerk.test",

	/** Family name of every test member. */
	FAMILY_NAME: "Tester",

	/** Environment variables the functions read. */
	ENV: {
		CONVEX_TO_N8N_SECRET: "test-convex-to-n8n-secret",
		N8N_TO_CONVEX_SECRET: "test-n8n-to-convex-secret",
		N8N_LOAN_EVENTS_WEBHOOK_URL: "https://n8n.test/webhook/loan-events",
		APP_BASE_URL: "https://lendloop.test",
	},

	/** The settings of the photos service, for a test that turns it on. */
	PHOTOS: {
		PHOTOS_URL: "https://lendloop.test/photos",
		PHOTOS_SECRET: "test-photos-secret",
	},

	/** Header n8n puts its signature in. */
	SIGNATURE_HEADER: "X-LendLoop-Signature",

	/** Header n8n puts the signing time in. */
	TIMESTAMP_HEADER: "X-LendLoop-Timestamp",

	/** Passes made over due scheduled functions, enough for one to schedule the next. */
	DRAIN_ROUNDS: 5,
} as const;
