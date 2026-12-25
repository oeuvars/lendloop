import type { NotificationStatus } from "../../../shared/types";

/** Which of the groups of the notification counts. */
export type StageGroupId = "onTheWay" | "arrived" | "needsALook";

/** The count of one state of notifications, ready to show. */
export interface NotificationStage {
	status: NotificationStatus;
	name: string;
	count: number;
	/** There are more than `count`. */
	isCapped: boolean;
	meaning: string;
	/** A message that stands here asks for attention. */
	isTrouble: boolean;
}

/** Counts under one title. */
export interface StageGroup {
	id: StageGroupId;
	title: string;
	stages: NotificationStage[];
}
