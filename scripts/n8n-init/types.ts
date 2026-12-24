/** How an n8n command ended. */
export type CommandResult = {
	/** Exit code, or null when a signal ended the process. */
	exitCode: number | null;
	/** Everything the command printed. */
	output: string;
};

/** Runs n8n commands. */
export type CommandRunner = {
	run(args: string[]): Promise<CommandResult>;
};

/** Where the import reads from. */
export type ImportSources = {
	/** Array of credentials for `import:credentials`. */
	credentialsFile: string;
	/** Folder of exported workflows. */
	workflowsFolder: string;
};
