import { fileURLToPath } from "node:url";

/**
 * Files the scripts read and write, located from this file so that neither the current
 * directory nor the machine matters. The n8n-init container mirrors this layout.
 */
export const REPOSITORY = {
	/** Root of the repository. */
	ROOT: fileURLToPath(new URL("../", import.meta.url)),

	/** Local settings and secrets, ignored by git. */
	ENV_FILE: fileURLToPath(new URL("../.env", import.meta.url)),

	/** Folder of generated credential files, ignored by git. */
	CREDENTIALS_FOLDER: fileURLToPath(new URL("../n8n/credentials/", import.meta.url)),

	/** Input of `n8n import:credentials`. */
	CREDENTIALS_FILE: fileURLToPath(new URL("../n8n/credentials/credentials.json", import.meta.url)),

	/** Key with which n8n encrypts stored credentials. */
	ENCRYPTION_KEY_FILE: fileURLToPath(new URL("../n8n/credentials/encryption-key", import.meta.url)),

	/** Exported workflows. */
	WORKFLOWS_FOLDER: fileURLToPath(new URL("../n8n/workflows/", import.meta.url)),

	/** Entry point of the installed Convex CLI. */
	CONVEX_CLI: fileURLToPath(new URL("../node_modules/convex/bin/main.js", import.meta.url)),
} as const;

/**
 * Variables that hold the current signing secret of each direction.
 */
export const SIGNING_SECRET_NAMES = {
	/** Signs Convex to n8n requests. */
	CONVEX_TO_N8N: "CONVEX_TO_N8N_SECRET",

	/** Signs n8n to Convex requests. */
	N8N_TO_CONVEX: "N8N_TO_CONVEX_SECRET",
} as const;

/**
 * Variables that hold a retiring signing secret. Setup never generates one.
 */
export const PREVIOUS_SECRET_NAMES = {
	/** Still accepted by n8n during a rotation. */
	CONVEX_TO_N8N: "CONVEX_TO_N8N_SECRET_PREVIOUS",
} as const;
