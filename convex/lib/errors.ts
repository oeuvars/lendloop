import { ConvexError } from "convex/values";
import type { ErrorCode, ErrorData } from "../../shared/types";

/** Ends the call with an error the client can map to a message. */
export function refuse(code: ErrorCode): never {
	throw new ConvexError<ErrorData>({ code });
}
