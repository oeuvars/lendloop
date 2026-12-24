import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { REPOSITORY } from "../constants.ts";
import { CONVEX_TIMEOUTS } from "./constants.ts";
import type { ConvexInvocation } from "./types.ts";

/** Runs the installed Convex CLI and masks secrets in what it prints. */
export class ConvexCli {
	async run({ args, input = "", secrets }: ConvexInvocation): Promise<void> {
		if (!existsSync(REPOSITORY.CONVEX_CLI)) {
			throw new Error("The Convex CLI is not installed. Run: pnpm install");
		}
		const child = spawn(process.execPath, [REPOSITORY.CONVEX_CLI, ...args], {
			cwd: REPOSITORY.ROOT,
			stdio: ["pipe", "pipe", "pipe"],
			timeout: CONVEX_TIMEOUTS.COMMAND_MS,
		});
		let output = "";
		for (const stream of [child.stdout, child.stderr]) {
			stream.setEncoding("utf8");
			stream.on("data", (chunk: string) => {
				output += chunk;
			});
		}
		// A CLI that exits before reading its input is reported through its exit code.
		child.stdin.on("error", () => {});
		child.stdin.end(input);
		const exitCode = await new Promise<number | null>((resolve, reject) => {
			child.on("error", reject);
			child.on("close", resolve);
		});
		for (const secret of secrets) {
			if (secret !== "") output = output.replaceAll(secret, "[hidden]");
		}
		process.stdout.write(output);
		if (exitCode !== 0) {
			const reason = exitCode === null ? "did not finish in time" : `failed with exit code ${exitCode}`;
			// The last two words that are not the env file: `set --force` or `remove NAME`.
			throw new Error(`convex env ${args.slice(-2).join(" ")} ${reason}.`);
		}
	}
}
