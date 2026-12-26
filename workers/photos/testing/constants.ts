/**
 * Fixed values of the Worker's tests. Header names are spelled out on purpose, so a change to
 * the wire contract fails a test.
 */
export const WORKER_TEST = {
	/** Host the requests name. */
	ORIGIN: "https://lendloop.test",

	/** The secret shared with Convex. */
	SECRET: "test-photos-secret",

	/** Instant at which the fake clock starts. */
	NOW: "2027-01-04T06:00:00Z",

	/** Key of the picture the tests upload. */
	KEY: "3f2b8c1a-9d4e-4f70-a1b2-c3d4e5f60718",

	/** A second key, for what one ticket may not do to another. */
	OTHER_KEY: "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",

	/** Header of the signature. */
	SIGNATURE_HEADER: "X-LendLoop-Signature",

	/** Header of the signing time. */
	TIMESTAMP_HEADER: "X-LendLoop-Timestamp",
} as const;
