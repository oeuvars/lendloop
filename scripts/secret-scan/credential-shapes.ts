import { ENTROPY_FLOOR, SECRET_PATTERNS } from "./constants.ts";

/** Recognizes names and strings that look like credentials. */
export class CredentialShapes {
	isSecretName(name: string): boolean {
		return SECRET_PATTERNS.SECRET_NAME.test(name.toLowerCase().replace(/[^a-z0-9]/g, ""));
	}

	/** What kind of credential the text contains, if any. */
	recognize(text: string): string | undefined {
		const shape = SECRET_PATTERNS.SHAPES.find(({ pattern }) => pattern.test(text));
		if (shape) return shape.label;
		return this.hasRandomRun(text) ? "long random string" : undefined;
	}

	private hasRandomRun(text: string): boolean {
		const stripped = text.replace(SECRET_PATTERNS.UUID, " ");
		const isHexKey = (stripped.match(SECRET_PATTERNS.HEX_RUN) ?? []).some(
			(run) => this.entropy(run) >= ENTROPY_FLOOR.HEX,
		);
		return (
			isHexKey ||
			(stripped.match(SECRET_PATTERNS.BASE64_RUN) ?? []).some(
				(run) =>
					// Words, slugs and paths rarely mix all three.
					/[a-z]/.test(run) &&
					/[A-Z]/.test(run) &&
					/[0-9]/.test(run) &&
					this.entropy(run) >= ENTROPY_FLOOR.BASE64,
			)
		);
	}

	/** Shannon entropy in bits per character. */
	private entropy(run: string): number {
		const counts = new Map<string, number>();
		for (const character of run) counts.set(character, (counts.get(character) ?? 0) + 1);
		let bits = 0;
		for (const count of counts.values()) {
			bits -= (count / run.length) * Math.log2(count / run.length);
		}
		return bits;
	}
}
