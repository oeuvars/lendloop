import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPOSITORY } from "../constants.ts";
import { isEntryPoint } from "../entry-point.ts";
import { CredentialShapes } from "./credential-shapes.ts";
import type { Finding } from "./types.ts";
import { WorkflowWalker } from "./workflow-walker.ts";

/** Fails when an exported workflow could carry a secret or instance data into the repository. */
export class SecretScan {
	private readonly walker = new WorkflowWalker(new CredentialShapes());

	scan(folder: string): Finding[] {
		const files = existsSync(folder)
			? readdirSync(folder).filter((file) => file.endsWith(".json"))
			: [];
		// Scanning nothing must not pass: a moved folder would switch the check off.
		if (files.length === 0) return [{ file: folder, path: "", reason: "no workflow to scan" }];
		return files.sort().flatMap((file) => this.scanFile(join(folder, file), file));
	}

	private scanFile(path: string, file: string): Finding[] {
		let workflow: unknown;
		try {
			workflow = JSON.parse(readFileSync(path, "utf8"));
		} catch {
			// The parser's message quotes the file, so it is not repeated.
			return [{ file, path: "", reason: "not valid JSON" }];
		}
		return this.walker.walk(workflow, file);
	}
}

if (isEntryPoint(import.meta.url)) {
	const findings = new SecretScan().scan(REPOSITORY.WORKFLOWS_FOLDER);
	for (const { file, node, path, reason } of findings) {
		const where = [file, node && `node "${node}"`, path].filter(Boolean).join(": ");
		console.error(`${where}: ${reason}`);
	}
	if (findings.length > 0) process.exitCode = 1;
	else console.log("No secrets or instance data found in the workflows.");
}
