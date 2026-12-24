/** One run of the Convex CLI. */
export type ConvexInvocation = {
	/** Arguments after `convex`. They are visible to `ps`, so none may be secret. */
	args: string[];
	/** Text piped to standard input. */
	input?: string;
	/** Values masked in whatever the CLI prints. */
	secrets: string[];
};
