import { literals } from "convex-helpers/validators";
import { LOAN, NOTIFICATION, TOOL, USER } from "../../shared/constants";
import { AUDIT, PHOTO_ROW } from "../constants";

export const toolCategory = literals(...TOOL.CATEGORIES);
export const toolCondition = literals(...TOOL.CONDITIONS);
export const loanStatus = literals(...LOAN.STATUSES);
export const notificationKind = literals(...NOTIFICATION.KINDS);
export const notificationStatus = literals(...NOTIFICATION.STATUSES);
export const role = literals(...USER.ROLES);
export const listingRemover = literals(...TOOL.REMOVERS);
export const photoStatus = literals(...PHOTO_ROW.STATUSES);
export const auditAction = literals(...AUDIT.ACTIONS);
export const auditTargetType = literals(...AUDIT.TARGET_TYPES);
