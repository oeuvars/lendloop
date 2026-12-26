import type { RefusalReason } from "./types";

/** Thrown where a request is turned down, and answered by the Worker. */
export class Refusal extends Error {
	readonly code: RefusalReason["code"];
	readonly status: RefusalReason["status"];

	constructor({ code, status }: RefusalReason) {
		super(code);
		this.code = code;
		this.status = status;
	}
}
