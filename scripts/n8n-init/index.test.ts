// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { N8N_INIT } from "./constants.ts";
import { N8nInit } from "./index.ts";
import type { CommandResult, ImportSources } from "./types.ts";

describe("N8nInit", () => {
	let folder: string;
	let sources: ImportSources;
	let commands: string[];

	beforeEach(() => {
		folder = mkdtempSync(join(tmpdir(), "n8n-init-"));
		sources = {
			credentialsFile: join(folder, "credentials.json"),
			workflowsFolder: join(folder, "workflows"),
		};
		commands = [];
		writeFileSync(sources.credentialsFile, JSON.stringify([{ id: "a" }, { id: "b" }]));
		mkdirSync(sources.workflowsFolder);
		for (const id of N8N_INIT.PUBLISH_ORDER) writeWorkflow(id);
	});

	afterEach(() => {
		rmSync(folder, { recursive: true, force: true });
	});

	function writeWorkflow(id: string): void {
		writeFileSync(
			join(sources.workflowsFolder, `${id}.json`),
			JSON.stringify({ id, nodes: [], connections: {} }),
		);
	}

	function init(answer: (args: string[]) => Partial<CommandResult> = () => ({})) {
		return new N8nInit(sources, {
			async run(args) {
				commands.push(args[0] === "publish:workflow" ? args[1] : args[0]);
				const output =
					args[0] === "import:credentials"
						? "Successfully imported 2 credentials."
						: "Successfully imported 4 workflows.";
				return { exitCode: 0, output, ...answer(args) };
			},
		});
	}

	it("imports, then publishes callees first", async () => {
		await init().run();
		expect(commands).toEqual([
			"import:credentials",
			"import:workflow",
			...N8N_INIT.PUBLISH_ORDER.map((id) => `--id=${id}`),
		]);
	});

	it.each(["import:credentials", "import:workflow"])("fails when %s skips an item", async (step) => {
		const run = init((args) =>
			args[0] === step ? { output: "Successfully imported 1 workflow. 1 credential." } : {},
		).run();
		await expect(run).rejects.toThrow(step);
	});

	it("stops at the first failed command", async () => {
		const run = init((args) => (args[0] === "publish:workflow" ? { exitCode: 1 } : {})).run();
		await expect(run).rejects.toThrow("exit code 1");
		expect(commands).toHaveLength(3);
	});

	it("refuses a file n8n would skip, before running anything", async () => {
		writeFileSync(join(sources.workflowsFolder, "error-handler.json"), "{}");
		await expect(init().run()).rejects.toThrow("error-handler.json");
		expect(commands).toEqual([]);
	});

	it("refuses a workflow that would stay unpublished", async () => {
		writeWorkflow("extra");
		await expect(init().run()).rejects.toThrow("Unexpected: extra");
		expect(commands).toEqual([]);
	});
});
