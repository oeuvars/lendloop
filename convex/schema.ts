import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
	auditAction,
	auditTargetType,
	listingRemover,
	loanStatus,
	notificationKind,
	notificationStatus,
	role,
	toolCategory,
	toolCondition,
} from "./lib/validators";

export default defineSchema({
	users: defineTable({
		tokenIdentifier: v.string(),
		firstName: v.string(),
		lastInitial: v.string(),
		email: v.string(),
		role,
		isTrustedLender: v.boolean(),
	}).index("by_token", ["tokenIdentifier"]),

	tools: defineTable({
		ownerId: v.id("users"),
		name: v.string(),
		category: toolCategory,
		condition: toolCondition,
		description: v.string(),
		isListed: v.boolean(),
		removedBy: v.optional(listingRemover),
		removedAt: v.optional(v.number()),
	})
		.index("by_owner", ["ownerId"])
		// Orders listed tools by age. The next index would group them by category first.
		.index("by_listed", ["isListed"])
		.index("by_listed_and_category", ["isListed", "category"]),

	loans: defineTable({
		toolId: v.id("tools"),
		lenderId: v.id("users"),
		borrowerId: v.id("users"),
		startDate: v.string(),
		endDate: v.string(),
		status: loanStatus,
		requestedAt: v.number(),
		decidedAt: v.optional(v.number()),
		returnedAt: v.optional(v.number()),
	})
		.index("by_tool_and_status", ["toolId", "status"])
		.index("by_lender_and_status", ["lenderId", "status"])
		.index("by_borrower", ["borrowerId"])
		.index("by_status_and_endDate", ["status", "endDate"]),

	notifications: defineTable({
		key: v.string(),
		kind: notificationKind,
		loanId: v.id("loans"),
		recipientId: v.id("users"),
		status: notificationStatus,
		attempts: v.number(),
		nextAttemptAt: v.optional(v.number()),
		claimedAt: v.optional(v.number()),
		claimedBy: v.optional(v.string()),
		channel: v.optional(v.string()),
		lastError: v.optional(v.string()),
		sentAt: v.optional(v.number()),
	})
		.index("by_key", ["key"])
		.index("by_loan", ["loanId"])
		.index("by_status_and_nextAttemptAt", ["status", "nextAttemptAt"])
		.index("by_claimedBy", ["claimedBy"]),

	automationFailures: defineTable({
		workflow: v.string(),
		executionId: v.string(),
		node: v.string(),
		message: v.string(),
		occurredAt: v.number(),
	}).index("by_executionId", ["executionId"]),

	automationHeartbeats: defineTable({
		workflow: v.string(),
		lastSeenAt: v.number(),
	}).index("by_workflow", ["workflow"]),

	auditLog: defineTable({
		actorId: v.id("users"),
		action: auditAction,
		targetType: auditTargetType,
		targetId: v.string(),
		at: v.number(),
	}),

	// At most one row. Every query reads it, so that writing it runs them all again.
	communityDay: defineTable({
		date: v.string(),
	}),
});
