import { REPOSITORY } from "../constants.ts";
import { EnvFile } from "../env-file/index.ts";
import {
	CONVEX_DEPLOYMENT_VARIABLES,
	CONVEX_TIMEOUTS,
	SIGNING_SECRET,
} from "./constants.ts";
import type { ConvexCli } from "./convex-cli.ts";
import type { SigningSecrets } from "./signing-secrets.ts";

/** Copies the variables Convex reads from `.env` onto the self-hosted deployment. */
export class ConvexSetup {
	private readonly signingSecrets: SigningSecrets;
	private readonly convexCli: ConvexCli;

	constructor(signingSecrets: SigningSecrets, convexCli: ConvexCli) {
		this.signingSecrets = signingSecrets;
		this.convexCli = convexCli;
	}

	/** Returns what was done, without any value. */
	async run(): Promise<string[]> {
		const envFile = EnvFile.read(REPOSITORY.ENV_FILE);
		const { REQUIRED, OPTIONAL, PHOTOS, CLI_REQUIRED, CLI_FORBIDDEN } = CONVEX_DEPLOYMENT_VARIABLES;
		const missing = [...REQUIRED, ...CLI_REQUIRED].filter((name) => envFile.get(name) === "");
		if (missing.length > 0) throw new Error(`Set these in .env first: ${missing.join(", ")}`);
		const forbidden = CLI_FORBIDDEN.filter((name) => envFile.get(name) !== "");
		if (forbidden.length > 0) {
			throw new Error(`Remove these from .env, which targets self-hosted Convex: ${forbidden.join(", ")}`);
		}
		if (PHOTOS.filter((name) => envFile.get(name) === "").length === 1) {
			throw new Error(`Set both ${PHOTOS.join(" and ")} in .env, or leave both blank.`);
		}
		this.signingSecrets.assertSafe(envFile);
		await this.assertReachable(envFile.get("CONVEX_SELF_HOSTED_URL"));

		const assigned = [...REQUIRED, ...OPTIONAL].filter((name) => envFile.get(name) !== "");
		const retired = OPTIONAL.filter((name) => envFile.get(name) === "");
		const secrets = [
			...SIGNING_SECRET.CONVEX_TO_N8N_NAMES,
			...SIGNING_SECRET.N8N_TO_CONVEX_NAMES,
			"CONVEX_SELF_HOSTED_ADMIN_KEY",
			"PHOTOS_SECRET",
		].map((name) => envFile.get(name));
		// `--env-file` makes the CLI take its target from `.env` alone, so a
		// CONVEX_DEPLOYMENT in `.env.local` cannot redirect or stop it.
		const target = ["env", "--env-file", REPOSITORY.ENV_FILE];

		await this.convexCli.run({
			args: [...target, "set", "--force"],
			input: assigned.map((name) => this.assignment(name, envFile.get(name))).join(""),
			secrets,
		});
		// A retired secret left on the deployment would still be accepted, and a setting still used.
		for (const name of retired) {
			await this.convexCli.run({ args: [...target, "remove", name], secrets });
		}
		return [`Set ${assigned.join(", ")}`, ...retired.map((name) => `Ensured ${name} is unset`)];
	}

	private async assertReachable(url: string): Promise<void> {
		const isUp = await fetch(new URL("/version", url), {
			signal: AbortSignal.timeout(CONVEX_TIMEOUTS.REACHABILITY_MS),
		}).then(
			(response) => response.ok,
			() => false,
		);
		if (!isUp) {
			throw new Error(`No Convex backend answers at ${url}. Start it with: docker compose up -d`);
		}
	}

	/** One dotenv line. Single quotes and backticks keep a value literal. */
	private assignment(name: string, value: string): string {
		const quote = ["'", "`"].find((candidate) => !value.includes(candidate));
		if (!quote) throw new Error(`${name} holds both a quote and a backtick, which cannot be passed on.`);
		return `${name}=${quote}${value}${quote}\n`;
	}
}
