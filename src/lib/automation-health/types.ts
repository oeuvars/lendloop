import type { NotificationStatus } from "../../../shared/types";

/** One row of the notification counts, ready to show. */
export interface NotificationTally {
	status: NotificationStatus;
	name: string;
	meaning: string;
	amount: string;
}
