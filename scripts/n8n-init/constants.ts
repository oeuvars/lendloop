/**
 * What the init container imports and publishes.
 */
export const N8N_INIT = {
	/** The n8n command line, on the PATH of the n8n image. */
	COMMAND: "n8n",

	/** Ids of every workflow, callees first: a caller cannot be published before its callee. */
	PUBLISH_ORDER: [
		"error-handler",
		"deliver-notification",
		"request-notification",
		"overdue-reminders",
	],

	/** The line `n8n import:credentials` prints with the number it stored. */
	CREDENTIALS_REPORT: /Successfully imported (\d+) credentials?\./,

	/** The line `n8n import:workflow` prints with the number it stored. */
	WORKFLOWS_REPORT: /Successfully imported (\d+) workflows?\./,
} as const;
