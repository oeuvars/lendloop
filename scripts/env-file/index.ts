import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

/** A `.env` file that can be read, and edited one line at a time. */
export class EnvFile {
	private readonly path: string;
	private content: string;

	private constructor(path: string, content: string) {
		this.path = path;
		this.content = content;
	}

	static read(path: string): EnvFile {
		if (!existsSync(path)) {
			throw new Error(`${path} is missing. Create it with: cp .env.example .env`);
		}
		return new EnvFile(path, readFileSync(path, "utf8"));
	}

	/** The value of a variable, or an empty string when it is unset or blank. */
	get(name: string): string {
		return parseEnv(this.content)[name] ?? "";
	}

	/** Rewrites the line that assigns the variable, or appends one. Other lines keep their bytes. */
	set(name: string, value: string): void {
		const assignment = new RegExp(`^([ \\t]*(?:export[ \\t]+)?${name}[ \\t]*=)([^\\r\\n]*)`, "gm");
		// The last assignment of a name is the one that takes effect.
		const match = [...this.content.matchAll(assignment)].at(-1);
		if (!match) {
			const separator = this.content === "" || this.content.endsWith("\n") ? "" : "\n";
			this.content += `${separator}${name}=${value}\n`;
			return;
		}
		const [line, prefix, rest] = match;
		const comment = /^[ \t]*(?:""|'')?[ \t]*(#.*)$/.exec(rest)?.[1];
		const replacement = `${prefix}${value}${comment ? ` ${comment}` : ""}`;
		this.content =
			this.content.slice(0, match.index) +
			replacement +
			this.content.slice(match.index + line.length);
	}

	/** Writes in place, so the file keeps its permissions. */
	save(): void {
		writeFileSync(this.path, this.content);
	}
}
