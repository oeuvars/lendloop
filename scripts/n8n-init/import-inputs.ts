import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { N8N_INIT } from "./constants.ts";
import type { ImportSources } from "./types.ts";

/**
 * Checks the files before n8n sees them. n8n skips a JSON file that is not a workflow
 * with a warning and exit code 0, and reports success for an empty folder.
 */
export class ImportInputs {
	private readonly sources: ImportSources;

	constructor(sources: ImportSources) {
		this.sources = sources;
	}

	/** Returns how many credentials the file holds. */
	countCredentials(): number {
		const credentials = this.parse(this.sources.credentialsFile);
		if (!Array.isArray(credentials) || credentials.length === 0) {
			throw new Error(`${this.sources.credentialsFile} must hold a non-empty array.`);
		}
		return credentials.length;
	}

	/** Returns how many workflows the folder holds: exactly the ones that get published. */
	countWorkflows(): number {
		// The same files `--separate` picks up, which leaves hidden ones out.
		const files = readdirSync(this.sources.workflowsFolder).filter(
			(file) => file.endsWith(".json") && !file.startsWith("."),
		);
		const ids = files.map((file) => this.readWorkflowId(join(this.sources.workflowsFolder, file)));
		const expected: readonly string[] = N8N_INIT.PUBLISH_ORDER;
		const missing = expected.filter((id) => !ids.includes(id));
		const unexpected = ids.filter((id) => !expected.includes(id));
		if (missing.length > 0 || unexpected.length > 0 || ids.length !== expected.length) {
			throw new Error(
				`${this.sources.workflowsFolder} must hold one file for each of ${expected.join(", ")}. ` +
					`Missing: ${missing.join(", ") || "none"}. Unexpected: ${unexpected.join(", ") || "none"}. ` +
					`Files: ${files.length}.`,
			);
		}
		return ids.length;
	}

	private readWorkflowId(path: string): string {
		const workflow = this.parse(path) as { id?: unknown; nodes?: unknown; connections?: unknown };
		if (
			typeof workflow?.id !== "string" ||
			!Array.isArray(workflow.nodes) ||
			typeof workflow.connections !== "object"
		) {
			throw new Error(`${path} is not a workflow with an id, nodes and connections.`);
		}
		return workflow.id;
	}

	private parse(path: string): unknown {
		const text = readFileSync(path, "utf8");
		try {
			return JSON.parse(text);
		} catch {
			// The parser quotes the text around the fault, which can be a secret.
			throw new Error(`${path} is not valid JSON.`);
		}
	}
}
