import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv, promisify } from "node:util";
import { DEPLOYMENT_CLI } from "./constants";

const execute = promisify(execFile);

/**
 * The backend's command line. It writes to whatever `.env` names, and on the owner's machine that
 * is the live deployment, so it works only in CI.
 */
export class Deployment {
	constructor() {
		if (process.env.GITHUB_ACTIONS !== "true") {
			throw new Error("These tests change the deployment in .env, so they run only in CI.");
		}
	}

	/** Calls an internal function. */
	async run(functionName: string, args: Record<string, unknown> = {}) {
		await this.convex(["run", "--env-file", DEPLOYMENT_CLI.ENV_FILE, functionName, JSON.stringify(args)]);
	}

	/** A value from `.env`, which the deployment was set up from. */
	variable(name: string) {
		const value = parseEnv(readFileSync(DEPLOYMENT_CLI.ENV_FILE, "utf8"))[name];
		if (!value) throw new Error(`${name} is not set in ${DEPLOYMENT_CLI.ENV_FILE}.`);

		return value;
	}

	/** Runs `whileMissing` with one variable changed, and puts the value of `.env` back. */
	async withVariable<Result>(
		{ name, value }: { name: string; value: string | null },
		whileMissing: () => Promise<Result>,
	) {
		const original = this.variable(name);
		const target = ["--env-file", DEPLOYMENT_CLI.ENV_FILE];
		await this.convex(value === null ? ["env", ...target, "remove", name] : ["env", ...target, "set", name, value]);
		try {
			return await whileMissing();
		} finally {
			await this.convex(["env", ...target, "set", name, original]);
		}
	}

	private async convex(args: string[]) {
		await execute(DEPLOYMENT_CLI.COMMAND, ["exec", "convex", ...args], { timeout: DEPLOYMENT_CLI.TIMEOUT_MS });
	}
}
