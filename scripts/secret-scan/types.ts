/** One reason to fail the scan. It never carries the offending value. */
export type Finding = {
	file: string;
	/** Name of the node the value sits in, when it sits in one. */
	node?: string;
	/** Keys leading to the value. */
	path: string;
	reason: string;
};

/** Where the walk currently is. */
export type Position = {
	file: string;
	node?: string;
	path: string;
};
