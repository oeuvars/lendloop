import { PREVIOUS_SECRET_NAMES, SIGNING_SECRET_NAMES } from "../constants.ts";

/**
 * How a signing secret is made and what it must satisfy.
 */
export const SIGNING_SECRET = {
	/** Random bytes in a generated secret. It is written as hex, two characters a byte. */
	BYTES: 32,

	/** Shortest secret accepted, in characters. */
	MIN_LENGTH: 32,

	/** Variables a Convex to n8n secret can sit in, the current one first. */
	CONVEX_TO_N8N_NAMES: [SIGNING_SECRET_NAMES.CONVEX_TO_N8N, PREVIOUS_SECRET_NAMES.CONVEX_TO_N8N],

	/** Variables an n8n to Convex secret can sit in, the current one first. */
	N8N_TO_CONVEX_NAMES: [SIGNING_SECRET_NAMES.N8N_TO_CONVEX, "N8N_TO_CONVEX_SECRET_PREVIOUS"],
} as const;

/**
 * The credentials n8n imports. The workflows refer to them by these ids.
 */
export const N8N_CREDENTIALS = {
	/** Verifies requests from Convex. */
	CONVEX_TO_N8N: { id: "convex-to-n8n", name: "Convex to n8n signing secret", type: "crypto" },

	/** Verifies requests from Convex signed with the secret being retired. */
	CONVEX_TO_N8N_PREVIOUS: {
		id: "convex-to-n8n-previous",
		name: "Convex to n8n previous signing secret",
		type: "crypto",
	},

	/** Signs requests to Convex. */
	N8N_TO_CONVEX: { id: "n8n-to-convex", name: "n8n to Convex signing secret", type: "crypto" },

	/** Sends email. */
	SMTP: { id: "smtp", name: "Outgoing mail", type: "smtp" },
} as const;

/**
 * The local mail server, which takes no login and offers no TLS.
 */
export const LOCAL_SMTP = {
	/** Compose service name. */
	host: "mailpit",

	/** SMTP port on the compose network. */
	port: 1025,

	/** No login. */
	user: "",

	/** No login. */
	password: "",

	/** No implicit TLS. */
	secure: false,

	/** No upgrade to TLS either. */
	disableStartTls: true,
} as const;

/**
 * Permissions of what setup writes.
 */
export const FILE_MODES = {
	/** Only the owner can enter the credentials folder on the host. */
	CREDENTIALS_FOLDER: 0o700,

	/**
	 * The files are bind-mounted one by one into the n8n containers, where uid 1000 reads
	 * them and is usually not their owner, so they must be readable by everyone. On the
	 * host the 0700 folder around them keeps other users out.
	 */
	CREDENTIAL_FILE: 0o644,
} as const;

/**
 * What the Convex deployment is told.
 */
export const CONVEX_DEPLOYMENT_VARIABLES = {
	/** Must have a value in `.env`. */
	REQUIRED: [
		"CLERK_JWT_ISSUER_DOMAIN",
		"APP_BASE_URL",
		"N8N_LOAN_EVENTS_WEBHOOK_URL",
		SIGNING_SECRET_NAMES.CONVEX_TO_N8N,
		SIGNING_SECRET_NAMES.N8N_TO_CONVEX,
	],

	/**
	 * Set on the deployment when they have a value in `.env`, and removed from it once blank
	 * again: the retiring secret Convex still accepts during a rotation (the other direction's
	 * is n8n's alone), and the two settings of the photos service.
	 */
	OPTIONAL: ["N8N_TO_CONVEX_SECRET_PREVIOUS", "PHOTOS_URL", "PHOTOS_SECRET"],

	/** Of no use one without the other, so both have a value or both are blank. */
	PHOTOS: ["PHOTOS_URL", "PHOTOS_SECRET"],

	/** Tell the CLI which backend to talk to. */
	CLI_REQUIRED: ["CONVEX_SELF_HOSTED_URL", "CONVEX_SELF_HOSTED_ADMIN_KEY"],

	/** Would point the CLI at another deployment. */
	CLI_FORBIDDEN: ["CONVEX_DEPLOY_KEY", "CONVEX_DEPLOYMENT"],
} as const;

/**
 * Bounds on talking to the self-hosted backend. The CLI retries an unreachable one forever.
 */
export const CONVEX_TIMEOUTS = {
	/** Longest wait for the backend to answer a version check (in milliseconds). */
	REACHABILITY_MS: 5_000,

	/** Longest run of one CLI command (in milliseconds). */
	COMMAND_MS: 60_000,
} as const;
