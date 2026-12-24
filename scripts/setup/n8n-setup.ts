import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { REPOSITORY, SIGNING_SECRET_NAMES } from "../constants.ts";
import { EnvFile } from "../env-file/index.ts";
import { FILE_MODES, LOCAL_SMTP, N8N_CREDENTIALS, SIGNING_SECRET } from "./constants.ts";
import type { SigningSecrets } from "./signing-secrets.ts";

/** Prepares what `docker compose up` needs: secrets, encryption key and credentials. */
export class N8nSetup {
	private readonly signingSecrets: SigningSecrets;

	constructor(signingSecrets: SigningSecrets) {
		this.signingSecrets = signingSecrets;
	}

	/** Returns what was done, without any value. */
	run(): string[] {
		const envFile = EnvFile.read(REPOSITORY.ENV_FILE);
		const generated = Object.values(SIGNING_SECRET_NAMES).filter((name) => envFile.get(name) === "");
		for (const name of generated) envFile.set(name, this.signingSecrets.make());
		// Checked before saving, so a refused `.env` is left as it was.
		this.signingSecrets.assertSafe(envFile);
		if (generated.length > 0) envFile.save();

		mkdirSync(REPOSITORY.CREDENTIALS_FOLDER, { recursive: true });
		chmodSync(REPOSITORY.CREDENTIALS_FOLDER, FILE_MODES.CREDENTIALS_FOLDER);
		const isNewKey = this.createEncryptionKey();
		this.writeCredentials(envFile);

		const name = (path: string) => relative(REPOSITORY.ROOT, path);
		return [
			generated.length > 0
				? `Generated ${generated.join(" and ")} in .env`
				: "Kept the signing secrets in .env",
			`${isNewKey ? "Created" : "Kept"} ${name(REPOSITORY.ENCRYPTION_KEY_FILE)}`,
			`Wrote ${name(REPOSITORY.CREDENTIALS_FILE)}`,
		];
	}

	/** Never replaces a key: stored credentials would become unreadable. */
	private createEncryptionKey(): boolean {
		const path = REPOSITORY.ENCRYPTION_KEY_FILE;
		const isNew = !existsSync(path);
		if (isNew) {
			// No trailing newline: n8n warns about one and trims it.
			writeFileSync(path, randomBytes(SIGNING_SECRET.BYTES).toString("hex"), { flag: "wx" });
		} else if (readFileSync(path, "utf8").trim() === "") {
			throw new Error(`${path} is empty. Restore the key, or delete the file and the n8n volume.`);
		}
		chmodSync(path, FILE_MODES.CREDENTIAL_FILE);
		return isNew;
	}

	private writeCredentials(envFile: EnvFile): void {
		const [current, previous] = SIGNING_SECRET.CONVEX_TO_N8N_NAMES;
		const hmac = (name: string) => ({ hmacSecret: envFile.get(name) });
		const credentials = [
			{ ...N8N_CREDENTIALS.CONVEX_TO_N8N, data: hmac(current) },
			{
				...N8N_CREDENTIALS.CONVEX_TO_N8N_PREVIOUS,
				// The Crypto node refuses an empty secret, so outside a rotation this repeats the current one.
				data: hmac(envFile.get(previous) === "" ? current : previous),
			},
			{ ...N8N_CREDENTIALS.N8N_TO_CONVEX, data: hmac(SIGNING_SECRET_NAMES.N8N_TO_CONVEX) },
			{ ...N8N_CREDENTIALS.SMTP, data: LOCAL_SMTP },
		];
		writeFileSync(REPOSITORY.CREDENTIALS_FILE, `${JSON.stringify(credentials, null, "\t")}\n`);
		chmodSync(REPOSITORY.CREDENTIALS_FILE, FILE_MODES.CREDENTIAL_FILE);
	}
}
