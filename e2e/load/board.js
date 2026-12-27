import { check } from "k6";
import crypto from "k6/crypto";
import http from "k6/http";
import { LOAD } from "./constants.js";

export const options = {
	scenarios: {
		board: { executor: "constant-vus", vus: LOAD.VIRTUAL_USERS, duration: LOAD.DURATION },
		reminders: {
			executor: "constant-arrival-rate",
			exec: "askForReminders",
			rate: LOAD.REMINDERS_PER_SECOND,
			duration: LOAD.DURATION,
			preAllocatedVUs: 2,
		},
	},
	thresholds: LOAD.THRESHOLDS,
};

/** A time and signature as n8n sends them with the reminder request. */
function signedHeaders() {
	const timestamp = String(Math.floor(Date.now() / 1000));
	const message = `${timestamp}.GET.${LOAD.OVERDUE_PATH}.`;
	const signature = crypto.hmac("sha256", __ENV.N8N_TO_CONVEX_SECRET, message, "hex");

	return { "X-LendLoop-Timestamp": timestamp, "X-LendLoop-Signature": `v1=${signature}` };
}

export default function putBoardUnderLoad() {
	const home = http.get(`${LOAD.APP_ADDRESS}/`, { tags: { target: "page" } });
	check(home, { "the homepage answers": ({ status }) => status === 200 });

	const catalog = http.post(
		`${LOAD.CONVEX_ADDRESS}/api/query`,
		JSON.stringify({ path: "catalog:listed", args: {}, format: "json" }),
		{ headers: { "Content-Type": "application/json" }, tags: { target: "query" } },
	);
	check(catalog, { "the catalog is read": (response) => response.json("status") === "success" });

	// Refusing an unsigned event is the webhook's work under a flood, so 401 is the right answer.
	const unsigned = http.post(LOAD.WEBHOOK_ADDRESS, "{}", {
		headers: { "Content-Type": "application/json" },
		tags: { target: "webhook" },
		responseCallback: http.expectedStatuses(401),
	});
	check(unsigned, { "an unsigned event is refused": ({ status }) => status === 401 });
}

export function askForReminders() {
	const overdue = http.get(`${LOAD.CONVEX_SITE_ADDRESS}${LOAD.OVERDUE_PATH}`, {
		headers: signedHeaders(),
		tags: { target: "signed" },
	});
	check(overdue, { "a signed request is accepted": ({ status }) => status === 200 });
}
