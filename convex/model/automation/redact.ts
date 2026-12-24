import { DISPATCH_POLICY } from "../../constants";

/**
 * Makes text from outside safe to store: anything shaped like an address goes,
 * then the rest is cut to length. In that order, so a cut cannot leave half an
 * address behind. Splitting on delimiters stays linear on hostile input.
 */
export function redact(text: string): string {
	return text
		.split(/([\s"'<>()[\]{},;:=]+)/)
		.map((part) => (/.(?:@|%40)./i.test(part) ? "[address]" : part))
		.join("")
		.slice(0, DISPATCH_POLICY.ERROR_MAX_LENGTH);
}
