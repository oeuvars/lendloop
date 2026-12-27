/**
 * The load the stack is put under, and what it has to hold to.
 */
export const LOAD = {
	/** People at once, and for how long. */
	VIRTUAL_USERS: 20,
	DURATION: "30s",

	/**
	 * Reminder requests a second. n8n asks once a day, and each request records a heartbeat in one
	 * row, so requests that arrive together conflict and some fail.
	 */
	REMINDERS_PER_SECOND: 1,

	/** Where the parts of the stack answer. */
	APP_ADDRESS: "http://localhost:3000",
	CONVEX_ADDRESS: "http://127.0.0.1:3210",
	CONVEX_SITE_ADDRESS: "http://127.0.0.1:3211",
	WEBHOOK_ADDRESS: "http://localhost:5678/webhook/loan-events",

	/** The signed request of the reminder workflow. */
	OVERDUE_PATH: "/automation/loans/overdue",

	/** Limits for a shared CI runner, which finds a collapse and not a slowdown of a few percent. */
	THRESHOLDS: {
		checks: ["rate>0.99"],
		http_req_failed: ["rate<0.01"],
		"http_req_duration{target:page}": ["p(95)<1500"],
		"http_req_duration{target:query}": ["p(95)<1500"],
		"http_req_duration{target:signed}": ["p(95)<2000"],
		"http_req_duration{target:webhook}": ["p(95)<2000"],
	},
};
