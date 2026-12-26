import type { ErrorCode, NotificationStatus } from "../../shared/types";
import type { Id } from "../_generated/dataModel";

/**
 * Writes one JSON line about a call. It takes no free text, so no argument,
 * address or unexpected error message can reach the log.
 */
export function logCall({
	functionName,
	actorId,
	code,
}: {
	functionName: string;
	actorId: Id<"users"> | null;
	code: ErrorCode | "OK" | "INTERNAL";
}): void {
	const line = JSON.stringify({ functionName, actorId, code });
	if (code === "OK") console.log(line);
	else if (code === "INTERNAL") console.error(line);
	else console.warn(line);
}

/**
 * Writes one JSON line about a delete of a picture's files. It takes closed words and a row id
 * only, so no key, address, header or error text can reach the log.
 */
export function logPhoto(entry: {
	event: "delete";
	code: "deleted" | "refused" | "timeout" | "unreachable";
	photoId: Id<"photos">;
	attempt: number;
}): void {
	console.log(JSON.stringify(entry));
}

/**
 * Writes one JSON line about a step of the automation. Keys, execution ids and
 * paths arrive from outside, so any text shaped like an address is withheld.
 */
export function logAutomation(entry: {
	event:
		| "claim"
		| "result"
		| "failure-report"
		| "dispatch"
		| "sweep"
		| "overdue"
		| "signature-rejected";
	code: string;
	key?: string;
	executionId?: string;
	notificationId?: Id<"notifications">;
	status?: NotificationStatus;
	attempt?: number;
	count?: number;
	path?: string;
}): void {
	console.log(
		JSON.stringify(entry, (_, value: unknown) =>
			typeof value === "string" && /@|%40/.test(value) ? "[address]" : value,
		),
	);
}
