import type { PhotoTicket } from "../../../shared/types";
import type { Doc } from "../../_generated/dataModel";

/** What a listing stores about its picture. */
export type PhotoRecord = NonNullable<Doc<"tools">["photo"]>;

/** A request to the photos service, signed ahead. */
export interface SignedRequest extends PhotoTicket {
	/** When the service stops taking the signature (in epoch milliseconds). */
	endsAt: number;
}

/** One delete of a picture's files, counted and ready to send. */
export interface Erasure {
	key: string;
	attempt: number;
	/** True when no ticket for the key works any more, so nothing can bring the files back. */
	isLast: boolean;
}
