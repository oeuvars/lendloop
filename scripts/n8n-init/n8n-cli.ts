import { spawn } from "node:child_process";
import { N8N_INIT } from "./constants.ts";
import type { CommandResult, CommandRunner } from "./types.ts";

/** Runs the n8n command line, passing its output through and keeping a copy. */
export class N8nCli implements CommandRunner {
	async run(args: string[]): Promise<CommandResult> {
		const child = spawn(N8N_INIT.COMMAND, args, { stdio: ["ignore", "pipe", "pipe"] });
		let output = "";
		for (const [stream, sink] of [
			[child.stdout, process.stdout],
			[child.stderr, process.stderr],
		] as const) {
			stream.setEncoding("utf8");
			stream.on("data", (chunk: string) => {
				output += chunk;
				sink.write(chunk);
			});
		}
		const exitCode = await new Promise<number | null>((resolve, reject) => {
			child.on("error", reject);
			child.on("close", resolve);
		});
		return { exitCode, output };
	}
}
