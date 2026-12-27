/**
 * The reminder workflow under test.
 */
export const AUTOMATION = {
	/** Cron expression the workflow is given in CI, in place of 9 in the morning. */
	QUICK_SCHEDULE: "*/10 * * * * *",

	/** Long enough for two more runs of the quick schedule (in milliseconds). */
	TWO_RUNS_MS: 25_000,

	/** Longest wait for a failed run to be reported. The fetch is tried three times. */
	FAILURE_TIMEOUT_MS: 90_000,

	/** The workflow file whose schedule CI quickens, from the repository root. */
	SCHEDULE_FILE: "n8n/workflows/overdue-reminders.json",
} as const;
