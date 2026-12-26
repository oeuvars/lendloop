import type { Loan } from "../../../shared/types";
import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import { refuse } from "../../lib/errors";
import type { Automation } from "../automation";
import type { Photos } from "../photos";
import type { Users } from "../users";
import type { Calendar } from "./calendar";

/**
 * Maps the loans of one listing to response fields. Built per listing, so each
 * user and tool is read once however many loans name them.
 */
export class LoanViews {
	private readonly ctx: QueryCtx;
	private readonly users: Users;
	private readonly automation: Automation;
	private readonly photos: Photos;
	private readonly calendar: Calendar;
	private readonly people = new Map<Id<"users">, Promise<Doc<"users">>>();
	private readonly tools = new Map<Id<"tools">, Promise<Loan["tool"]>>();

	constructor({
		ctx,
		users,
		automation,
		photos,
		calendar,
	}: {
		ctx: QueryCtx;
		users: Users;
		automation: Automation;
		photos: Photos;
		calendar: Calendar;
	}) {
		this.ctx = ctx;
		this.users = users;
		this.automation = automation;
		this.photos = photos;
		this.calendar = calendar;
	}

	/** The fields every viewer of a loan gets. Neither party is among them. */
	async loan(loan: Doc<"loans">): Promise<Loan> {
		const [tool, activity] = await Promise.all([
			this.tool(loan.toolId),
			this.automation.activity(loan),
		]);
		return {
			loanId: loan._id,
			tool,
			startDate: loan.startDate,
			endDate: loan.endDate,
			status: loan.status,
			isOverdue: this.calendar.isOverdue(loan),
			daysOverdue: this.calendar.daysOverdue(loan),
			requestedAt: loan.requestedAt,
			decidedAt: loan.decidedAt ?? null,
			returnedAt: loan.returnedAt ?? null,
			activity,
		};
	}

	/** The raw row. The caller decides which of its fields the viewer may see. */
	user(userId: Id<"users">): Promise<Doc<"users">> {
		const user = this.people.get(userId) ?? this.users.find(userId);
		this.people.set(userId, user);
		return user;
	}

	private tool(toolId: Id<"tools">): Promise<Loan["tool"]> {
		const tool = this.tools.get(toolId) ?? this.readTool(toolId);
		this.tools.set(toolId, tool);
		return tool;
	}

	private async readTool(toolId: Id<"tools">): Promise<Loan["tool"]> {
		const tool = await this.ctx.db.get(toolId);
		if (!tool) refuse("NOT_FOUND");
		return {
			toolId,
			name: tool.name,
			category: tool.category,
			condition: tool.condition,
			isListed: tool.isListed,
			photo: this.photos.view(tool.photo),
		};
	}
}
