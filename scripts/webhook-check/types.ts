/** One request and the status it must get. */
export type EventCase = {
	name: string;
	expectedStatus: number;
	headers: Record<string, string>;
	body: Uint8Array<ArrayBuffer> | FormData;
};

/** What a case got back. */
export type CaseResult = {
	name: string;
	expected: string;
	received: string;
	isPass: boolean;
};

/** The secrets the webhook is expected to accept. */
export type SigningPair = {
	secret: string;
	/** Blank outside a rotation. */
	previousSecret: string;
};
