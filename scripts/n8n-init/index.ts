import { REPOSITORY } from "../constants.ts";
import { isEntryPoint } from "../entry-point.ts";
import { N8N_INIT } from "./constants.ts";
import { ImportInputs } from "./import-inputs.ts";
import { N8nCli } from "./n8n-cli.ts";
import type { CommandRunner, ImportSources } from "./types.ts";

/** Loads credentials and workflows into n8n and publishes them. Safe to repeat. */
export class N8nInit {
	private readonly sources: ImportSources;
	private readonly inputs: ImportInputs;
	private readonly cli: CommandRunner;

	constructor(sources: ImportSources, cli: CommandRunner = new N8nCli()) {
		this.sources = sources;
		this.inputs = new ImportInputs(sources);
		this.cli = cli;
	}

	/** Throws at the first step that did not do all of its work. */
	async run(): Promise<void> {
		const credentialCount = this.inputs.countCredentials();
		const workflowCount = this.inputs.countWorkflows();

		await this.importAll({
			args: ["import:credentials", `--input=${this.sources.credentialsFile}`],
			report: N8N_INIT.CREDENTIALS_REPORT,
			count: credentialCount,
		});
		await this.importAll({
			args: ["import:workflow", "--separate", `--input=${this.sources.workflowsFolder}`],
			report: N8N_INIT.WORKFLOWS_REPORT,
			count: workflowCount,
		});
		for (const id of N8N_INIT.PUBLISH_ORDER) {
			await this.command(["publish:workflow", `--id=${id}`]);
		}
	}

	/** An import that skips an item still exits 0, so the reported count is checked. */
	private async importAll({ args, report, count }: { args: string[]; report: RegExp; count: number }) {
		const output = await this.command(args);
		const imported = Number(report.exec(output)?.[1] ?? 0);
		if (imported !== count) {
			throw new Error(`n8n ${args[0]} stored ${imported} of ${count}.`);
		}
	}

	private async command(args: string[]): Promise<string> {
		const { exitCode, output } = await this.cli.run(args);
		if (exitCode !== 0) throw new Error(`n8n ${args.join(" ")} failed with exit code ${exitCode}.`);
		return output;
	}
}

if (isEntryPoint(import.meta.url)) {
	try {
		await new N8nInit({
			credentialsFile: REPOSITORY.CREDENTIALS_FILE,
			workflowsFolder: REPOSITORY.WORKFLOWS_FOLDER,
		}).run();
		console.log("n8n-init: credentials imported, workflows imported and published.");
	} catch (error) {
		console.error(`n8n-init: ${error instanceof Error ? error.message : error}`);
		process.exitCode = 1;
	}
}
