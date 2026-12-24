import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Whether Node was started on this module, as opposed to importing it. */
export function isEntryPoint(moduleUrl: string): boolean {
	const started = process.argv[1];
	return started !== undefined && realpathSync(started) === fileURLToPath(moduleUrl);
}
