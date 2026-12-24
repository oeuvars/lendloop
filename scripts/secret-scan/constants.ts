/**
 * What marks a name or a value as secret.
 */
export const SECRET_PATTERNS = {
	/** A key or parameter name, lowercased with separators removed, that holds a secret. */
	SECRET_NAME:
		/(password|passwd|passphrase|secret|token|apikey|privatekey|secretkey|accesskey|authorization|cookie)$/,

	/** Credential formats that are recognizable wherever they appear. */
	SHAPES: [
		{ label: "private key block", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
		{ label: "JSON web token", pattern: /eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,}/ },
		{
			label: "prefixed API key",
			pattern:
				/(?<![A-Za-z0-9])(?:(?:sk|rk)_(?:live|test)_\w{8,}|sk[_-][\w-]{20,}|pk_live_\w{8,}|whsec_\w{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|xox[abeoprs]-[\w-]{10,}|(?:AKIA|ASIA)[0-9A-Z]{16})/,
		},
		{ label: "URL with a password", pattern: /[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]+@/i },
	],

	/** A read of an environment variable whose name says it is secret. */
	SECRET_ENVIRONMENT_READ:
		/\$env\s*(?:\??\.\s*|\[\s*['"`])\w*(?:SECRET|KEY|TOKEN|PASSWORD)(?:_PREVIOUS)?(?!\w)/i,

	/** An n8n expression that takes its value from somewhere else. */
	REFERENCE_EXPRESSION: /^=[\s\S]*\{\{[\s\S]*\$[\s\S]*\}\}/,

	/** Removed before looking for random runs: ids of this form are not secrets. */
	UUID: /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,

	/** A hexadecimal run long enough to be a key. */
	HEX_RUN: /(?<![A-Za-z0-9])[0-9a-fA-F]{32,}(?![A-Za-z0-9])/g,

	/** A base64 or base64url run long enough to be a key. */
	BASE64_RUN: /[A-Za-z0-9+/_-]{32,}={0,2}/g,
} as const;

/**
 * How random a long run must be to count as a key, in bits of entropy per character.
 */
export const ENTROPY_FLOOR = {
	/** Random hex is close to 4. Repeated digits and padding are far below this. */
	HEX: 3,

	/** Random base64 of 32 characters or more is above 4.3. Words and paths are lower. */
	BASE64: 4.2,
} as const;

/**
 * Parts of an exported workflow the scan treats specially.
 */
export const WORKFLOW_EXPORT = {
	/**
	 * The only top-level fields a committed workflow may have. A raw export has more, and
	 * its `shared` field holds the name and email of the instance owner.
	 */
	FIELDS: ["id", "name", "active", "nodes", "connections", "settings", "pinData", "meta", "tags"],

	/** The only fields a node may give for a credential. */
	CREDENTIAL_REFERENCE_FIELDS: ["id", "name"],

	/** A hash n8n writes into exports to identify the instance. It grants nothing. */
	INSTANCE_ID_PATH: "meta.instanceId",
} as const;
