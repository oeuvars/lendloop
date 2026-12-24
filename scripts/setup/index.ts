import { isEntryPoint } from "../entry-point.ts";
import { ConvexCli } from "./convex-cli.ts";
import { ConvexSetup } from "./convex-setup.ts";
import { N8nSetup } from "./n8n-setup.ts";
import { SigningSecrets } from "./signing-secrets.ts";

/** The local setup, one command for each moment it is needed. */
export class Setup {
	private readonly n8nSetup: N8nSetup;
	private readonly convexSetup: ConvexSetup;

	constructor() {
		const signingSecrets = new SigningSecrets();
		this.n8nSetup = new N8nSetup(signingSecrets);
		this.convexSetup = new ConvexSetup(signingSecrets, new ConvexCli());
	}

	/** `n8n` runs before `docker compose up`, and `convex` once the backend is running. */
	async run(command: string | undefined): Promise<string[]> {
		if (command === "n8n") return this.n8nSetup.run();
		if (command === "convex") return this.convexSetup.run();
		throw new Error("Usage: node scripts/setup/index.ts <n8n|convex>");
	}
}

if (isEntryPoint(import.meta.url)) {
	try {
		for (const line of await new Setup().run(process.argv[2])) console.log(line);
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exitCode = 1;
	}
}
