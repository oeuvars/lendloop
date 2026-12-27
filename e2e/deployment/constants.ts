/**
 * How the tests reach the backend's command line.
 */
export const DEPLOYMENT_CLI = {
	/** The command every call starts with. `--env-file` takes the target from `.env` alone. */
	COMMAND: "pnpm",

	/** Longest one call may take (in milliseconds). */
	TIMEOUT_MS: 60_000,

	/** The file that names the deployment. */
	ENV_FILE: ".env",

	/** Where this machine reaches the backend's HTTP actions. */
	SITE_ADDRESS: "http://127.0.0.1:3211",

	/** A webhook address that nothing listens on, which keeps a notification waiting. */
	DEAD_WEBHOOK_ADDRESS: "http://127.0.0.1:9/webhook",
} as const;
