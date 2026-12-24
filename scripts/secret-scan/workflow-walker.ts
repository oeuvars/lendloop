import { SECRET_PATTERNS, WORKFLOW_EXPORT } from "./constants.ts";
import type { CredentialShapes } from "./credential-shapes.ts";
import type { Finding, Position } from "./types.ts";

/** Visits every value of an exported workflow. */
export class WorkflowWalker {
	private readonly shapes: CredentialShapes;

	constructor(shapes: CredentialShapes) {
		this.shapes = shapes;
	}

	walk(workflow: unknown, file: string): Finding[] {
		const position: Position = { file, path: "" };
		return [...this.inspectFields(workflow, position), ...this.visit(workflow, position)];
	}

	/** A raw export carries instance data, such as its owner's name and email. */
	private inspectFields(workflow: unknown, position: Position): Finding[] {
		// `export:workflow --all` writes a list, whose items would escape this check.
		if (!this.isRecord(workflow)) return [this.finding(position, "not a single workflow")];
		const allowed: readonly string[] = WORKFLOW_EXPORT.FIELDS;
		const findings = Object.keys(workflow)
			.filter((field) => !allowed.includes(field))
			.map((field) => this.finding(this.child(position, field), "field of a raw export, remove it"));
		if (workflow.active !== false) {
			findings.push(this.finding(this.child(position, "active"), "must be false, n8n-init publishes"));
		}
		return findings;
	}

	private visit(value: unknown, position: Position): Finding[] {
		if (typeof value === "string") return this.inspectText(value, position);
		if (Array.isArray(value)) {
			const isNodeList = /(^|\.)nodes$/.test(position.path);
			return value.flatMap((item, index) => {
				const next = { ...position, path: `${position.path}[${index}]` };
				if (!isNodeList || !this.isRecord(item)) return this.visit(item, next);
				const node = this.label(typeof item.name === "string" ? item.name : "", `#${index}`);
				const inNode = { ...next, node };
				return [...this.inspectCredentials(item.credentials, inNode), ...this.visit(item, inNode)];
			});
		}
		if (!this.isRecord(value)) return [];

		const findings: Finding[] = [];
		// Header, query and assignment lists keep the name and the value side by side.
		if (typeof value.name === "string" && this.shapes.isSecretName(value.name)) {
			if (this.isLiteral(value.value)) {
				findings.push(this.finding(this.child(position, "value"), "literal value under a secret name"));
			}
		}
		for (const [key, item] of Object.entries(value)) {
			const next = this.child(position, key);
			if (this.shapes.recognize(key)) findings.push(this.finding(next, "credential used as a key"));
			if (this.shapes.isSecretName(key) && this.isLiteral(item)) {
				findings.push(this.finding(next, "literal value under a secret name"));
			}
			findings.push(...this.visit(item, next));
		}
		return findings;
	}

	private inspectText(text: string, position: Position): Finding[] {
		const findings: Finding[] = [];
		if (SECRET_PATTERNS.SECRET_ENVIRONMENT_READ.test(text)) {
			findings.push(this.finding(position, "reads a secret from the environment"));
		}
		const shape =
			position.path === WORKFLOW_EXPORT.INSTANCE_ID_PATH ? undefined : this.shapes.recognize(text);
		if (shape) findings.push(this.finding(position, shape));
		return findings;
	}

	/** A node names a credential by id and name. Anything more is credential content. */
	private inspectCredentials(credentials: unknown, position: Position): Finding[] {
		if (!this.isRecord(credentials)) return [];
		const allowed: readonly string[] = WORKFLOW_EXPORT.CREDENTIAL_REFERENCE_FIELDS;
		return Object.entries(credentials).flatMap(([type, reference]) => {
			const at = this.child(this.child(position, "credentials"), type);
			if (!this.isRecord(reference)) {
				return [this.finding(at, "credential reference is not an id and a name")];
			}
			return Object.keys(reference)
				.filter((field) => !allowed.includes(field))
				.map((field) => this.finding(this.child(at, field), "extra field in a credential reference"));
		});
	}

	/** Text written into the workflow, as opposed to nothing or a lookup. */
	private isLiteral(value: unknown): boolean {
		if (typeof value === "number") return true;
		if (typeof value !== "string" || value === "" || value === "=") return false;
		return !SECRET_PATTERNS.REFERENCE_EXPRESSION.test(value);
	}

	private child(position: Position, key: string): Position {
		const segment = this.label(key, "(redacted key)");
		return { ...position, path: position.path ? `${position.path}.${segment}` : segment };
	}

	/** Names are printed, so one that looks like a credential is replaced. */
	private label(name: string, fallback: string): string {
		return name && !this.shapes.recognize(name) ? name : fallback;
	}

	private finding({ file, node, path }: Position, reason: string): Finding {
		return { file, node, path, reason };
	}

	private isRecord(value: unknown): value is Record<string, unknown> {
		return typeof value === "object" && value !== null && !Array.isArray(value);
	}
}
