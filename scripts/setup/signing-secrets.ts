import { randomBytes } from "node:crypto";
import type { EnvFile } from "../env-file/index.ts";
import { SIGNING_SECRET } from "./constants.ts";

/** Makes signing secrets and refuses unsafe ones. */
export class SigningSecrets {
	make(): string {
		return randomBytes(SIGNING_SECRET.BYTES).toString("hex");
	}

	/** Throws on a short secret, or on one that both directions accept. */
	assertSafe(envFile: EnvFile): void {
		const assigned = (names: readonly string[]) => names.filter((name) => envFile.get(name) !== "");
		const outbound = assigned(SIGNING_SECRET.CONVEX_TO_N8N_NAMES);
		const inbound = assigned(SIGNING_SECRET.N8N_TO_CONVEX_NAMES);
		for (const name of [...outbound, ...inbound]) {
			if (envFile.get(name).length < SIGNING_SECRET.MIN_LENGTH) {
				throw new Error(`${name} is shorter than ${SIGNING_SECRET.MIN_LENGTH} characters.`);
			}
		}
		for (const name of outbound) {
			const twin = inbound.find((other) => envFile.get(other) === envFile.get(name));
			if (twin) {
				throw new Error(`${name} and ${twin} are equal. Each direction needs its own secret.`);
			}
		}
	}
}
